import React, { useState, useEffect } from 'react';
import { formatINR } from '../utils/formatters';

export default function TaxNotes({ token }) {
  const [taxData, setTaxData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchTaxAssessment();
    }
  }, [token]);

  const fetchTaxAssessment = async () => {
    try {
      const res = await fetch('/api/tax/assessment', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setTaxData(data);
    } catch (e) {
      console.error('Fetch tax assessment error:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-4 py-12 text-center font-sans text-xs text-[#9492AB]">
        Computing tax estimates from your ledger...
      </div>
    );
  }

  if (!taxData) return null;

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-6 space-y-8 font-sans">
      {/* Header */}
      <div className="pb-4 border-b border-white/10">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h2 className="font-sans font-semibold text-2xl text-white">
            Tax Awareness & Indian Fiscal Notes
          </h2>
          {taxData.fy && (
            <span className="text-[11px] font-sans px-2.5 py-0.5 rounded-full bg-white/5 text-[#9492AB] border border-white/10">
              {taxData.fy}
            </span>
          )}
        </div>
        <p className="text-[#9492AB] text-xs font-sans mt-0.5">
          Calculated dynamically from your actual recorded salary, freelance payouts, and qualified payments.
        </p>
      </div>

      {/* Mandatory Always-Visible Legal Disclaimer */}
      <div className="p-4 border border-white/10 bg-white/[0.02] rounded-2xl text-center backdrop-blur-md">
        <p className="font-sans text-xs text-[#9492AB] tracking-wide uppercase font-medium">
          General information only • Not a substitute for a licensed Chartered Accountant
        </p>
      </div>

      {/* Overview Cards (Sheer Glass, Geist Font) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 border border-white/10 bg-white/[0.02] rounded-2xl backdrop-blur-md">
          <span className="text-[11px] text-[#9492AB] uppercase tracking-wider font-medium">
            Annualized Gross Inflow
          </span>
          <p className="text-2xl text-white font-semibold mt-1 tabular-nums">
            {formatINR(taxData.annualizedGross)}
          </p>
          <span className="text-[11px] text-[#9492AB] mt-1 inline-block">
            Based on {taxData.monthsRecorded} months of recorded activity
          </span>
        </div>

        <div className="p-5 border border-white/10 bg-white/[0.02] rounded-2xl backdrop-blur-md">
          <span className="text-[11px] text-[#9492AB] uppercase tracking-wider font-medium">
            Salaried vs Freelance
          </span>
          <p className="text-2xl text-white font-semibold mt-1 tabular-nums">
            {formatINR(taxData.annualizedSalary)}
          </p>
          <span className="text-[11px] text-[#9492AB] mt-1 inline-block">
            + {formatINR(taxData.annualizedFreelance)} freelance retainers
          </span>
        </div>

        <div className="p-5 border border-[#2FD3F2]/30 bg-[#2FD3F2]/5 rounded-2xl backdrop-blur-md">
          <span className="text-[11px] text-[#2FD3F2] uppercase tracking-wider font-medium">
            Recommended Regime
          </span>
          <p className="text-2xl text-[#2FD3F2] font-semibold mt-1">
            {taxData.recommendedRegime}
          </p>
          <span className="text-[11px] text-[#2FD3F2]/80 mt-1 inline-block">
            Saves ~{formatINR(Math.abs(taxData.newRegime.estimatedTax - taxData.oldRegime.estimatedTax))} in tax
          </span>
        </div>
      </div>

      {/* Regime Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* New Tax Regime */}
        <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-7 rounded-2xl flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-sans font-semibold text-lg text-white">
                New Tax Regime (Default)
              </h3>
              <span className="text-[11px] font-sans px-2.5 py-0.5 rounded-full bg-[#2FD3F2]/10 text-[#2FD3F2] border border-[#2FD3F2]/30 font-medium">
                LOWER SLAB RATES
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs font-sans">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Gross Estimated Inflow</span>
                <span className="text-white font-medium tabular-nums">{formatINR(taxData.annualizedGross)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Standard Deduction</span>
                <span className="text-[#2FD3F2] font-medium tabular-nums">-{formatINR(taxData.newRegime.stdDeduction)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Taxable Net Income</span>
                <span className="text-white font-medium tabular-nums">{formatINR(taxData.newRegime.taxableIncome)}</span>
              </div>
              <div className="flex justify-between py-2 pt-3 font-medium items-baseline">
                <span className="text-white">Estimated Tax + Cess (4%)</span>
                <span className="text-xl text-[#2FD3F2] font-semibold tabular-nums">
                  {formatINR(taxData.newRegime.estimatedTax)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-sans text-[#9492AB] leading-relaxed">
              The New Regime (FY 2025-26) features expanded slabs with ₹75,000 standard deduction for salaried income
              {taxData.newRegime.rebate87AApplied
                ? ' and an 87A rebate applied — your taxable income is within ₹12 Lakhs, so no tax is due.'
                : ' and 87A rebate up to ₹12 Lakhs of taxable income.'}{' '}
              No proof submission required.
            </p>
          </div>
        </div>

        {/* Old Tax Regime */}
        <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-7 rounded-2xl flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-sans font-semibold text-lg text-white">
                Old Tax Regime (With Deductions)
              </h3>
              <span className="text-[11px] font-sans px-2.5 py-0.5 rounded-full bg-white/5 text-[#9492AB] border border-white/10 font-medium">
                80C / 80D EXEMPTIONS
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs font-sans">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Gross Estimated Inflow</span>
                <span className="text-white font-medium tabular-nums">{formatINR(taxData.annualizedGross)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Standard Deduction (Salaried)</span>
                <span className="text-[#2FD3F2] font-medium tabular-nums">-{formatINR(taxData.oldRegime.stdDeduction)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]" title="Assumed fully utilized — see assumptions below">
                  Section 80C Deductions <span className="text-[#E8734A]">*</span>
                </span>
                <span className="text-[#2FD3F2] font-medium tabular-nums">-{formatINR(taxData.oldRegime.sec80C)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]" title="Estimated from health-insurance-like entries, capped at ₹25,000">
                  Section 80D (Health Insurance) <span className="text-[#E8734A]">*</span>
                </span>
                <span className="text-[#2FD3F2] font-medium tabular-nums">-{formatINR(taxData.oldRegime.sec80D)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-[#9492AB]">Taxable Net Income</span>
                <span className="text-white font-medium tabular-nums">{formatINR(taxData.oldRegime.taxableIncome)}</span>
              </div>
              <div className="flex justify-between py-2 pt-3 font-medium items-baseline">
                <span className="text-white">Estimated Tax + Cess (4%)</span>
                <span className="text-xl text-[#C8B6FF] font-semibold tabular-nums">
                  {formatINR(taxData.oldRegime.estimatedTax)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-sans text-[#9492AB] leading-relaxed">
              Deductions are estimated from qualified transactions (e.g. PPF, mutual fund SIPs, ELSS, health insurance premiums) recorded in your ledger.
            </p>
          </div>
        </div>
      </div>

      {/* Assumptions — what the numbers do and do not claim */}
      {taxData.assumptions && taxData.assumptions.length > 0 && (
        <div className="border border-white/10 bg-white/[0.02] p-6 rounded-2xl backdrop-blur-md">
          <h3 className="font-sans font-medium text-sm text-white mb-3">
            What these estimates assume
          </h3>
          <ul className="space-y-2">
            {taxData.assumptions.map((a, i) => (
              <li key={i} className="flex items-start gap-2 text-xs font-sans text-[#9492AB] leading-relaxed">
                <span className="text-[#E8734A] mt-0.5 shrink-0">*</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
