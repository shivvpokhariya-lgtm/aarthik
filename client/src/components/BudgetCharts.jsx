import React, { useState, useEffect } from 'react';
import { formatINR } from '../utils/formatters';
import { IconEdit, IconCheck } from './Icons';

export default function BudgetCharts({
  token,
  selectedMonth,
  onChangeMonth,
  selectedCategory,
  onSelectCategory,
  onBudgetUpdated,
}) {
  const [budgets, setBudgets] = useState([]);
  const [trends, setTrends] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editLimitValue, setEditLimitValue] = useState('');
  const [saveError, setSaveError] = useState('');
  const [savingCategory, setSavingCategory] = useState(null);

  useEffect(() => {
    if (token) {
      fetchBudgets();
      fetchAnalytics();
    }
  }, [selectedMonth, token]);

  const fetchBudgets = async () => {
    try {
      const res = await fetch(`/api/budgets?month=${selectedMonth || ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.budgets) setBudgets(data.budgets);
    } catch (e) {
      console.error('Fetch budgets error:', e);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/budgets/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.trends) setTrends(data.trends);
    } catch (e) {
      console.error('Fetch analytics error:', e);
    }
  };

  const handleSaveBudget = async (category) => {
    const parsed = Number(editLimitValue);
    if (editLimitValue === '' || !Number.isFinite(parsed) || parsed < 0) {
      setSaveError('Enter a valid non-negative limit.');
      return;
    }
    setSaveError('');
    setSavingCategory(category);
    try {
      const res = await fetch(`/api/budgets/${encodeURIComponent(category)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ limit: parsed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update budget.');
      setEditingCategory(null);
      setEditLimitValue('');
      fetchBudgets();
      if (onBudgetUpdated) onBudgetUpdated();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSavingCategory(null);
    }
  };

  // Custom SVG Trend Line Chart Coordinates Calculation
  const chartHeight = 220;
  const chartWidth = 760;
  const paddingX = 60;
  const paddingY = 35;

  const maxVal = Math.max(
    ...trends.flatMap((t) => [t.income, t.expense]),
    100000
  );

  const points = trends.map((t, index) => {
    const x =
      trends.length > 1
        ? paddingX + (index / (trends.length - 1)) * (chartWidth - paddingX * 2)
        : chartWidth / 2;
    const yIncome =
      chartHeight -
      paddingY -
      (t.income / maxVal) * (chartHeight - paddingY * 2);
    const yExpense =
      chartHeight -
      paddingY -
      (t.expense / maxVal) * (chartHeight - paddingY * 2);
    return { ...t, x, yIncome, yExpense };
  });

  const incomePath = points.length > 0
    ? points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.yIncome}`, '')
    : '';

  const expensePath = points.length > 0
    ? points.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.yExpense}`, '')
    : '';

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-6 space-y-10 font-sans">
      {/* 1. Monthly Flow Chart (Crafted Minimalist SVG on Sheer Glass) */}
      <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between pb-4 border-b border-white/10 gap-2">
          <div>
            <h2 className="font-sans font-semibold text-2xl text-white">
              Spending Velocity Over Time
            </h2>
            <p className="text-[#9492AB] text-xs font-sans mt-0.5">
              Inflows & Outflows • Click any month node to focus the money field.
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs font-sans">
            <div className="flex items-center gap-2">
              <span className="w-3 h-[2px] bg-[#2FD3F2] rounded-full" />
              <span className="text-white font-medium">Inflow</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-[2px] bg-[#C8B6FF] rounded-full" />
              <span className="text-[#C8B6FF] font-medium">Outflow</span>
            </div>
          </div>
        </div>

        {/* SVG Chart with thin 2px lines, zero gridlines, labels beside data */}
        <div className="mt-6 w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-60 min-w-[620px] select-none"
          >
            {/* Income Line: 2px stroke in Cyan */}
            <path
              d={incomePath}
              fill="none"
              stroke="#2FD3F2"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Outflow Line: 2px stroke in Violet */}
            <path
              d={expensePath}
              fill="none"
              stroke="#C8B6FF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Points and Labels */}
            {points.map((p) => {
              const isSelected = selectedMonth === p.key;
              return (
                <g
                  key={p.key}
                  className="cursor-pointer group"
                  onClick={() => onChangeMonth(isSelected ? 'all' : p.key)}
                >
                  {isSelected && (
                    <line
                      x1={p.x}
                      y1={paddingY - 10}
                      x2={p.x}
                      y2={chartHeight - paddingY + 10}
                      stroke="#2FD3F2"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      opacity="0.6"
                    />
                  )}

                  {/* Income point */}
                  <circle
                    cx={p.x}
                    cy={p.yIncome}
                    r="4"
                    fill="#000000"
                    stroke="#2FD3F2"
                    strokeWidth="2"
                    className="group-hover:scale-125 transition-transform"
                  />
                  {/* Outflow point */}
                  <circle
                    cx={p.x}
                    cy={p.yExpense}
                    r="4"
                    fill="#000000"
                    stroke="#C8B6FF"
                    strokeWidth="2"
                    className="group-hover:scale-125 transition-transform"
                  />

                  {/* Month Label below */}
                  <text
                    x={p.x}
                    y={chartHeight - 8}
                    textAnchor="middle"
                    fill={isSelected ? '#2FD3F2' : '#9492AB'}
                    fontSize="11"
                    fontFamily="Geist, sans-serif"
                    fontWeight={isSelected ? '600' : '400'}
                  >
                    {p.key}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 2. Category Budget Threshold Limits */}
      <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-8 rounded-3xl backdrop-blur-md">
        <div className="pb-4 border-b border-white/10">
          <h2 className="font-sans font-semibold text-2xl text-white">
            Category Guardrails & Limits
          </h2>
          <p className="text-[#9492AB] text-xs font-sans mt-0.5">
            Set monthly ceiling thresholds to detect lifestyle inflation before it compounds.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const spent = b.spent || 0;
            const limit = b.limit || 0;
            const percentage = limit > 0 ? (spent / limit) * 100 : 0;
            const isOver = percentage > 100;
            const isNear = percentage >= 80 && !isOver;
            const isEditing = editingCategory === b.category;

            return (
              <div
                key={b.category}
                className="p-5 border border-white/10 bg-white/[0.02] rounded-2xl flex flex-col justify-between hover:border-white/20 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="font-sans font-medium text-sm text-white">
                      {b.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-sans px-2 py-0.5 rounded-full ${
                          isOver
                            ? 'bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30 font-medium'
                            : isNear
                            ? 'bg-[#E8734A]/15 text-[#E8734A] border border-[#E8734A]/30 font-medium'
                            : 'bg-white/5 text-[#9492AB] border border-white/10'
                        }`}
                      >
                        {percentage.toFixed(0)}% Used
                      </span>
                      <button
                        onClick={() => {
                          setEditingCategory(b.category);
                          setEditLimitValue(b.limit ?? '');
                          setSaveError('');
                        }}
                        className="text-[#9492AB] hover:text-white transition-colors"
                        title="Edit threshold limit"
                      >
                        <IconEdit className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden my-3">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver
                          ? 'bg-[#F43F5E]'
                          : isNear
                          ? 'bg-[#E8734A]'
                          : 'bg-[#2FD3F2]'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-sans text-[#9492AB]">
                    <span>Spent: <strong className="text-white tabular-nums">{formatINR(spent)}</strong></span>
                    <span>Limit: <strong className="text-white tabular-nums">{limit > 0 ? formatINR(limit) : 'No limit set'}</strong></span>
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-4 pt-3 border-t border-white/10">
                    {saveError && (
                      <p className="mb-2 text-[11px] font-sans text-[#F43F5E]">{saveError}</p>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Enter limit ₹"
                        value={editLimitValue}
                        onChange={(e) => setEditLimitValue(e.target.value)}
                        className="flex-1 bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] rounded-xl px-3 py-1.5 text-xs text-white outline-none tabular-nums"
                      />
                      <button
                        onClick={() => handleSaveBudget(b.category)}
                        disabled={savingCategory === b.category}
                        className="px-3 py-1.5 bg-white text-black font-sans font-medium text-xs rounded-xl hover:bg-white/90 disabled:opacity-50"
                      >
                        {savingCategory === b.category ? 'Saving…' : 'Save'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingCategory(null);
                          setSaveError('');
                        }}
                        className="px-2 py-1.5 text-xs text-[#9492AB] hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
