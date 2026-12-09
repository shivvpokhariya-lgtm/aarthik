import React, { useState } from 'react';
import {
  IconLock,
  IconSparkles,
  IconDocument,
  IconBarChart,
  IconReceipt,
  IconTag,
  IconArrowRight,
  IconCheck,
  IconUpload,
  IconAlert,
} from './Icons';

export default function CapabilityShowcase({ onOpenLogin }) {
  const [activeVelocityMonth, setActiveVelocityMonth] = useState('Oct');

  const velocityData = {
    Jun: { inflow: 160000, outflow: 52000, net: 108000, rent: 85, dining: 60 },
    Jul: { inflow: 165000, outflow: 56000, net: 109000, rent: 88, dining: 68 },
    Aug: { inflow: 170000, outflow: 51000, net: 119000, rent: 89, dining: 55 },
    Sep: { inflow: 175000, outflow: 54200, net: 120800, rent: 90, dining: 62 },
    Oct: { inflow: 187000, outflow: 59027, net: 127973, rent: 91, dining: 71 },
  };

  const currentMonthData = velocityData[activeVelocityMonth];

  return (
    <div id="capabilities" className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-24 sm:py-32 space-y-28 font-sans">
      {/* 1. Architecture Header */}
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md text-[#2FD3F2] font-sans text-xs tracking-wider uppercase mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2FD3F2] animate-pulse" />
          <span>Architecture of Capability</span>
        </div>
        <h2 className="font-sans font-semibold text-3xl sm:text-5xl md:text-6xl tracking-[-0.04em] text-white leading-[1.1] mb-6">
          Everything your money touches.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2FD3F2] via-white to-[#C8B6FF]">
            Private by default.
          </span>
        </h2>
        <p className="font-sans text-[#E2E0F0] text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
          Aarthik replaces invasive bank scrapers and cloud tracking with high-speed local computation. Here is what runs completely inside your machine.
        </p>
      </div>

      {/* 2. FEATURE 1: The Living Cash Velocity Graph (Real SVG Interactive Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-sans font-medium text-[#2FD3F2] tracking-wider uppercase">
            01 • Living Cash Velocity
          </span>
          <h3 className="font-sans font-semibold text-2xl sm:text-4xl text-white tracking-[-0.03em] leading-snug">
            Every rupee tracked in real time. Before thresholds breach.
          </h3>
          <p className="font-sans text-sm sm:text-base text-[#E2E0F0] leading-relaxed">
            Aarthik analyzes your inflow vs. outflow velocity as you spend. Proactive indicators alert you when a category is approaching its monthly ceiling—so you maintain financial discipline effortlessly.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              ₹ Lakhs & Crores Native
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Proactive Threshold Alerts
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Zero Cloud Sync
            </span>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-xs font-semibold tracking-tight transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <span>Explore Live Velocity</span>
              <IconArrowRight className="w-3.5 h-3.5 stroke-black stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Interactive Visual Graph Component */}
        <div className="lg:col-span-7 border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-white/10 gap-3">
            <div>
              <p className="font-sans text-xs text-[#9492AB] uppercase tracking-wider">
                Monthly Net Runway ({activeVelocityMonth} 2026)
              </p>
              <p className="font-sans font-semibold text-2xl sm:text-3xl text-white tabular-nums mt-0.5">
                +₹{currentMonthData.net.toLocaleString('en-IN')}{' '}
                <span className="text-xs text-[#2FD3F2] font-normal font-sans">
                  ({((currentMonthData.net / currentMonthData.inflow) * 100).toFixed(1)}% Saved)
                </span>
              </p>
            </div>

            {/* Month Selector Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-white/[0.03] border border-white/10 rounded-xl">
              {Object.keys(velocityData).map((m) => (
                <button
                  key={m}
                  onClick={() => setActiveVelocityMonth(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-sans transition-all ${
                    activeVelocityMonth === m
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-[#9492AB] hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Curves */}
          <div className="mt-6">
            <svg viewBox="0 0 600 200" className="w-full h-48 select-none overflow-visible">
              <defs>
                <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#2FD3F2" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#2FD3F2" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Threshold ceiling line */}
              <line x1="40" y1="120" x2="560" y2="120" stroke="#F43F5E" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
              <text x="560" y="115" textAnchor="end" fill="#F43F5E" fontSize="10" fontFamily="Geist, sans-serif" opacity="0.8">
                ₹60,000 Expense Ceiling
              </text>

              {/* Inflow Wave: Cyan */}
              <path
                d="M 50 70 Q 150 65 250 55 T 450 45 T 550 35"
                fill="none"
                stroke="#2FD3F2"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Outflow Wave: Violet */}
              <path
                d="M 50 145 Q 150 140 250 150 T 450 142 T 550 135"
                fill="none"
                stroke="#C8B6FF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Active Month Checkpoints */}
              <circle cx="550" cy="35" r="5" fill="#000000" stroke="#2FD3F2" strokeWidth="3" />
              <circle cx="550" cy="135" r="5" fill="#000000" stroke="#C8B6FF" strokeWidth="3" />
            </svg>

            <div className="flex items-center justify-between text-xs font-sans text-[#9492AB] pt-2 px-2 border-t border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-3 h-[2px] bg-[#2FD3F2] rounded-full" />
                <span className="text-white font-medium">Inflow: ₹{currentMonthData.inflow.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-[2px] bg-[#C8B6FF] rounded-full" />
                <span className="text-[#C8B6FF] font-medium">Outflow: ₹{currentMonthData.outflow.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Real-time Category Guardrails Breakdown */}
          <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 bg-white/[0.02] border border-white/10 rounded-2xl">
              <div className="flex justify-between text-xs font-sans mb-1.5">
                <span className="text-white font-medium">Rent & Housing</span>
                <span className="text-[#F43F5E] font-medium">{currentMonthData.rent}% of Limit</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#F43F5E] rounded-full" style={{ width: `${currentMonthData.rent}%` }} />
              </div>
            </div>

            <div className="p-3.5 bg-white/[0.02] border border-white/10 rounded-2xl">
              <div className="flex justify-between text-xs font-sans mb-1.5">
                <span className="text-white font-medium">Food & Dining</span>
                <span className="text-[#2FD3F2] font-medium">{currentMonthData.dining}% of Limit</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#2FD3F2] rounded-full" style={{ width: `${currentMonthData.dining}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FEATURE 2: Bank Statement Auditing (Visual Drag-and-Drop Simulator) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Visual Simulation Terminal */}
        <div className="order-2 lg:order-1 lg:col-span-7 border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <IconDocument className="w-4 h-4 text-[#2FD3F2]" />
              <span className="font-sans font-semibold text-sm text-white">
                Offline Bank Parser Simulation
              </span>
            </div>
            <span className="text-[10px] font-sans px-2.5 py-0.5 rounded-full bg-[#2FD3F2]/10 text-[#2FD3F2] border border-[#2FD3F2]/30">
              100% On-Device
            </span>
          </div>

          {/* Sample Statement Drag Zone */}
          <div className="my-5 p-6 border border-dashed border-white/20 rounded-2xl bg-white/[0.015] text-center">
            <IconUpload className="w-8 h-8 text-[#2FD3F2] mx-auto mb-2 opacity-80" />
            <p className="font-sans text-xs text-white font-medium">
              HDFC_Oct2026_Statement.pdf
            </p>
            <p className="font-sans text-[11px] text-[#9492AB] mt-0.5">
              Parsed 32 movements in 14ms • 0 bytes sent over network
            </p>
          </div>

          {/* Extracted Rows Preview */}
          <div className="space-y-2">
            {[
              { date: '10 Oct 2026', desc: 'Swiggy Gourmet Food Delivery', cat: 'Food & Dining', amount: '-₹820', status: 'Parsed (98%)' },
              { date: '11 Oct 2026', desc: 'Monthly Freelance UI Milestone', cat: 'Freelance Income', amount: '+₹35,000', status: 'Verified' },
              { date: '12 Oct 2026', desc: 'Zepto Instant Grocery Delivery', cat: 'Groceries', amount: '-₹560', status: 'Parsed (95%)' },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs font-sans">
                <div>
                  <p className="text-white font-medium">{r.desc}</p>
                  <p className="text-[#9492AB] text-[11px]">{r.date} • {r.cat}</p>
                </div>
                <div className="text-right">
                  <p className={`font-semibold tabular-nums ${r.amount.startsWith('+') ? 'text-[#2FD3F2]' : 'text-white'}`}>
                    {r.amount}
                  </p>
                  <span className="text-[10px] text-[#9492AB]">{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5 space-y-6">
          <span className="text-xs font-sans font-medium text-[#2FD3F2] tracking-wider uppercase">
            02 • Offline Statement Auditing
          </span>
          <h3 className="font-sans font-semibold text-2xl sm:text-4xl text-white tracking-[-0.03em] leading-snug">
            Drop raw PDF or CSV statements. Audited in milliseconds.
          </h3>
          <p className="font-sans text-sm sm:text-base text-[#E2E0F0] leading-relaxed">
            Never share your net banking passwords or link bank APIs. Drop your monthly statement file directly from HDFC, SBI, ICICI, Axis, or Kotak. Our offline regex engine parses, deduplicates, and stages your ledger on your device.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              PDF & CSV Ingestion
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Offline Regex Engine
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Staging Review Gate
            </span>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-xs font-semibold tracking-tight transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <span>Audit Your Statement</span>
              <IconArrowRight className="w-3.5 h-3.5 stroke-black stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. FEATURE 3: Grounded AI Intelligence ("Ask Aarthik" Interactive Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-6">
          <span className="text-xs font-sans font-medium text-[#2FD3F2] tracking-wider uppercase">
            03 • Grounded AI Intelligence
          </span>
          <h3 className="font-sans font-semibold text-2xl sm:text-4xl text-white tracking-[-0.03em] leading-snug">
            Ask questions in plain English. Grounded by SQL truth.
          </h3>
          <p className="font-sans text-sm sm:text-base text-[#E2E0F0] leading-relaxed">
            Generic chatbots invent and hallucinate financial numbers. Ask Aarthik queries actual SQL ledger schema and proves every single number with mathematical certainty.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Zero Hallucinations
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Schema-Bound SQL Queries
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Private Local Masking
            </span>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-xs font-semibold tracking-tight transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <span>Consult Ask Aarthik</span>
              <IconArrowRight className="w-3.5 h-3.5 stroke-black stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Conversation Mockup */}
        <div className="lg:col-span-7 border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs text-[#9492AB]">
            <span className="text-[#2FD3F2] font-medium">Ask Aarthik Intelligence Preview</span>
            <span>Local Database Verified</span>
          </div>

          {/* User Query */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-[#9492AB] mb-1">YOU</span>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/20 text-white text-xs sm:text-sm font-medium">
              "What was my burn rate this month compared to September?"
            </div>
          </div>

          {/* Assistant Answer */}
          <div className="flex flex-col items-start">
            <span className="text-[10px] text-[#2FD3F2] mb-1 font-medium">AARTHIK ASSISTANT</span>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-white text-xs sm:text-sm leading-relaxed space-y-2">
              <p>
                In October 2026, total outflow was <strong className="text-white">₹59,027</strong> across 18 transactions. In September, your outflow was <strong className="text-white">₹54,200</strong>.
              </p>
              <p className="text-[#E2E0F0]">
                Spending increased by <strong className="text-[#E8734A]">+8.9%</strong>, primarily driven by ₹4,827 higher Food & Dining and Swiggy deliveries.
              </p>
              <div className="pt-2 border-t border-white/10 font-sans text-[11px] text-[#2FD3F2]">
                ✓ SQL Ledger Proof: SELECT category, SUM(amount) FROM transactions WHERE month = '2026-10' GROUP BY category
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. FEATURE 4: New vs. Old Tax Regime Live Comparison Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive Comparison Bar */}
        <div className="order-2 lg:order-1 lg:col-span-7 border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-xl shadow-2xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <p className="text-xs text-[#9492AB] uppercase tracking-wider font-medium">Annualized Salary Profile</p>
              <p className="text-2xl font-semibold text-white tabular-nums">₹15,00,000 CTC</p>
            </div>
            <span className="text-xs font-sans px-3 py-1 rounded-full bg-[#2FD3F2]/15 text-[#2FD3F2] border border-[#2FD3F2]/30 font-medium">
              Save ₹18,200 in New Regime
            </span>
          </div>

          <div className="space-y-5">
            {/* New Regime Bar */}
            <div>
              <div className="flex justify-between text-xs font-sans mb-1.5">
                <span className="text-white font-medium">New Tax Regime (Recommended)</span>
                <span className="text-[#2FD3F2] font-semibold tabular-nums">₹1,30,000 Tax</span>
              </div>
              <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#2FD3F2] rounded-full" style={{ width: '45%' }} />
              </div>
              <p className="text-[11px] text-[#9492AB] mt-1">₹75k Standard Deduction • No proof submission required</p>
            </div>

            {/* Old Regime Bar */}
            <div>
              <div className="flex justify-between text-xs font-sans mb-1.5">
                <span className="text-white font-medium">Old Tax Regime</span>
                <span className="text-[#C8B6FF] font-semibold tabular-nums">₹1,48,200 Tax</span>
              </div>
              <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#C8B6FF] rounded-full" style={{ width: '58%' }} />
              </div>
              <p className="text-[11px] text-[#9492AB] mt-1">Requires ₹1.5L in 80C + ₹25k in 80D health insurance</p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5 space-y-6">
          <span className="text-xs font-sans font-medium text-[#2FD3F2] tracking-wider uppercase">
            04 • Fiscal Advisory
          </span>
          <h3 className="font-sans font-semibold text-2xl sm:text-4xl text-white tracking-[-0.03em] leading-snug">
            Compare New vs. Old Tax Regimes with zero guesswork.
          </h3>
          <p className="font-sans text-sm sm:text-base text-[#E2E0F0] leading-relaxed">
            Indian tax laws change every budget. Aarthik simulates both regimes dynamically based on your actual salary credits, mutual fund investments, and health insurance payouts.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              AY 2025–26 & 2026–27
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              80C & 80D Simulation
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-sans text-white bg-white/[0.04] border border-white/10">
              Section 87A Rebate
            </span>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-xs font-semibold tracking-tight transition-all duration-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <span>Calculate Tax Notes</span>
              <IconArrowRight className="w-3.5 h-3.5 stroke-black stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* 6. FEATURE 5: Sovereignty Architecture Diagram */}
      <div className="p-8 sm:p-12 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-sans font-medium text-[#2FD3F2] tracking-wider uppercase">
            05 • Architecture of Sovereignty
          </span>
          <h3 className="font-sans font-semibold text-2xl sm:text-4xl text-white tracking-tight mt-2">
            Local SQLite Vault vs. Traditional Cloud Apps
          </h3>
          <p className="text-[#E2E0F0] text-xs sm:text-sm mt-2">
            Why storing your financial transactions locally changes everything.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional App Risk */}
          <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.01] space-y-4">
            <div className="flex items-center gap-2 text-[#F43F5E] font-medium text-xs uppercase tracking-wider">
              <span>✕ Traditional Fintech Apps</span>
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-[#9492AB]">
              <li className="flex items-start gap-2.5">
                <span className="text-[#F43F5E] mt-0.5">•</span>
                <span>Requires net banking passwords and SMS access</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#F43F5E] mt-0.5">•</span>
                <span>Uploads every purchase to remote cloud databases</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#F43F5E] mt-0.5">•</span>
                <span>Data sold to advertisers and credit broker pipelines</span>
              </li>
            </ul>
          </div>

          {/* Aarthik Sovereignty */}
          <div className="p-6 rounded-2xl border border-[#2FD3F2]/30 bg-[#2FD3F2]/5 space-y-4">
            <div className="flex items-center gap-2 text-[#2FD3F2] font-medium text-xs uppercase tracking-wider">
              <span>✓ Aarthik Local Sovereignty</span>
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-white">
              <li className="flex items-start gap-2.5">
                <span className="text-[#2FD3F2] mt-0.5">✓</span>
                <span>Zero bank logins, zero credential sharing</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#2FD3F2] mt-0.5">✓</span>
                <span>Encrypted SQLite vault isolated on your personal machine</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#2FD3F2] mt-0.5">✓</span>
                <span>Zero analytics, zero tracking, zero cloud telemetry</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 7. Bottom Conversion Banner */}
      <div className="p-8 sm:p-12 rounded-3xl border border-white/15 bg-white/[0.025] backdrop-blur-2xl text-center space-y-6">
        <h3 className="font-sans font-semibold text-3xl sm:text-5xl text-white tracking-[-0.03em]">
          Ready to experience your financial sovereignty?
        </h3>
        <p className="font-sans text-sm sm:text-base text-[#E2E0F0] max-w-xl mx-auto leading-relaxed">
          Open your private local vault in seconds. Zero remote servers, zero credential scraping, pure mathematical ledger truth.
        </p>

        <div className="pt-2">
          <button
            onClick={onOpenLogin}
            className="px-8 py-3.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-sm font-semibold tracking-tight transition-all duration-200 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"
          >
            Use Aarthik
          </button>
        </div>
      </div>
    </div>
  );
}
