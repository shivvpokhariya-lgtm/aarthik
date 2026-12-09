import express from 'express';
import db from '../db/index.js';
import { requireAuth } from './authMiddleware.js';

const router = express.Router();
router.use(requireAuth);

/**
 * New Regime slab tax for FY 2025-26 (AY 2026-27, per Budget 2025):
 * 0-4L nil | 4-8L 5% | 8-12L 10% | 12-16L 15% | 16-20L 20% | 20-24L 25% | >24L 30%
 */
function newRegimeSlabTax(taxable) {
  const slabs = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.10],
    [1600000, 0.15],
    [2000000, 0.20],
    [2400000, 0.25],
    [Infinity, 0.30],
  ];
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of slabs) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, cap) - prev) * rate;
    prev = cap;
  }
  return tax;
}

/**
 * Old Regime slab tax (unchanged for years):
 * 0-2.5L nil | 2.5-5L 5% | 5-10L 20% | >10L 30%
 */
function oldRegimeSlabTax(taxable) {
  let tax = 0;
  if (taxable > 1000000) {
    tax += (taxable - 1000000) * 0.30 + 112500;
  } else if (taxable > 500000) {
    tax += (taxable - 500000) * 0.20 + 12500;
  } else if (taxable > 250000) {
    tax += (taxable - 250000) * 0.05;
  }
  return tax;
}

/**
 * Calculates tax breakdown based on user's actual recorded transactions.
 * Estimates only — surfaced with explicit assumptions, never advice.
 */
router.get('/assessment', (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch user's recorded income and potential deductions
    const incomeRows = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'income'
      GROUP BY category
    `).all(userId);

    let totalRecordedIncome = 0;
    let salaryIncome = 0;
    let freelanceIncome = 0;

    for (const r of incomeRows) {
      totalRecordedIncome += r.total;
      if (r.category.toLowerCase().includes('salary')) salaryIncome += r.total;
      else if (r.category.toLowerCase().includes('freelance')) freelanceIncome += r.total;
    }

    // Count distinct months to annualize realistically
    const monthsCount = db.prepare(`
      SELECT COUNT(DISTINCT strftime('%Y-%m', date)) as cnt
      FROM transactions
      WHERE user_id = ?
    `).get(userId).cnt || 1;

    // Annualized projections (12 months based on recorded average)
    const annualizedGross = Math.round((totalRecordedIncome / monthsCount) * 12);
    const annualizedSalary = Math.round((salaryIncome / monthsCount) * 12);
    const annualizedFreelance = Math.round((freelanceIncome / monthsCount) * 12);

    // 2. Identify potential deductions from ledger (e.g. Health Insurance)
    const healthInsRows = db.prepare(`
      SELECT SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND (note LIKE '%health insurance%' OR note LIKE '%hdfc ergo%' OR category = 'Health & Wellness')
    `).get(userId);

    const healthInsurancePaid = healthInsRows.total || 0;
    const eligible80D = Math.min(healthInsurancePaid, 25000); // 80D limit for self/family

    // 3. New Tax Regime — FY 2025-26 slabs (Budget 2025)
    const newRegimeStdDeduction = salaryIncome > 0 ? 75000 : 0;
    const newTaxableIncome = Math.max(0, annualizedGross - newRegimeStdDeduction);

    // 87A rebate: zero tax when taxable income <= ₹12L (marginal relief ignored — estimate)
    const rebate87AApplied = newTaxableIncome <= 1200000;
    const newRegimeTax = rebate87AApplied ? 0 : newRegimeSlabTax(newTaxableIncome);
    const newRegimeTotalTax = Math.round(newRegimeTax * 1.04); // 4% Health & Education Cess

    // 4. Old Tax Regime
    const oldRegimeStdDeduction = salaryIncome > 0 ? 50000 : 0;
    const sec80CAssumed = 150000; // assumption, surfaced below
    const oldDeductions = oldRegimeStdDeduction + eligible80D + sec80CAssumed;
    const oldTaxableIncome = Math.max(0, annualizedGross - oldDeductions);

    let oldRegimeTax = oldRegimeSlabTax(oldTaxableIncome);
    if (oldTaxableIncome <= 500000) oldRegimeTax = 0; // 87A rebate
    const oldRegimeTotalTax = Math.round(oldRegimeTax * 1.04);

    // 5. GST Threshold & 44ADA Presumptive Taxation Notes
    const gstThreshold = 2000000; // ₹20 Lakhs for services
    const gstStatus = {
      freelanceAnnualized: annualizedFreelance,
      threshold: gstThreshold,
      isExempt: annualizedFreelance < gstThreshold,
      percentOfThreshold: ((annualizedFreelance / gstThreshold) * 100).toFixed(1),
      section44ADAEligible: annualizedFreelance < 7500000,
      presumptiveProfit: Math.round(annualizedFreelance * 0.50),
    };

    res.json({
      fy: 'FY 2025-26 (AY 2026-27)',
      monthsRecorded: monthsCount,
      annualizedGross,
      annualizedSalary,
      annualizedFreelance,
      healthInsurancePaid,
      eligible80D,
      newRegime: {
        taxableIncome: newTaxableIncome,
        stdDeduction: newRegimeStdDeduction,
        rebate87AApplied,
        estimatedTax: newRegimeTotalTax,
      },
      oldRegime: {
        taxableIncome: oldTaxableIncome,
        stdDeduction: oldRegimeStdDeduction,
        sec80C: sec80CAssumed,
        sec80D: eligible80D,
        deductions: oldDeductions,
        estimatedTax: oldRegimeTotalTax,
      },
      recommendedRegime: newRegimeTotalTax <= oldRegimeTotalTax ? 'New Tax Regime' : 'Old Tax Regime',
      gst: gstStatus,
      assumptions: [
        'Income is annualized from your recorded months — actual yearly income may differ.',
        'Old regime assumes Section 80C fully utilized at ₹1,50,000 (not verified from your ledger).',
        'Section 80D estimated from health-insurance-like entries, capped at ₹25,000.',
        'New regime uses FY 2025-26 slabs; 87A rebate applied up to ₹12L taxable (marginal relief not modelled).',
        'Estimates exclude surcharge, professional tax, and state-specific levies.',
      ],
      disclaimer: 'General information only. Not a substitute for a licensed Chartered Accountant.',
    });
  } catch (err) {
    console.error('Tax assessment error:', err);
    res.status(500).json({ error: 'Failed to compute tax notes.' });
  }
});

export default router;
