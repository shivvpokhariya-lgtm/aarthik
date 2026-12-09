import React, { useState } from 'react';
import { formatINR, formatDate } from '../utils/formatters';
import {
  IconPlus,
  IconSearch,
  IconTrash,
  IconEdit,
  IconIncome,
  IconExpense,
} from './Icons';

export default function TransactionLedger({
  transactions = [],
  selectedMonth,
  onChangeMonth,
  availableMonths = [],
  selectedCategory,
  onChangeCategory,
  categories = [],
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteTransaction,
}) {
  const [activeTypeFilter, setActiveTypeFilter] = useState('all');

  const filteredTransactions = transactions.filter((tx) => {
    if (activeTypeFilter !== 'all' && tx.type !== activeTypeFilter) return false;
    return true;
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-6">
      {/* Controls & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-3">
          {/* Month selector */}
          <div className="relative">
            <select
              value={selectedMonth || 'all'}
              onChange={(e) => onChangeMonth(e.target.value)}
              className="bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans text-xs px-3.5 py-2 outline-none appearance-none pr-8 cursor-pointer rounded-xl transition-colors"
            >
              <option value="all" className="bg-[#0E0D16]">ALL MONTHS</option>
              {availableMonths.map((m) => (
                <option key={m} value={m} className="bg-[#0E0D16]">
                  {m}
                </option>
              ))}
            </select>
            <span className="absolute right-2.5 top-2.5 pointer-events-none text-[#9492AB] text-[10px]">
              ▼
            </span>
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory || 'all'}
              onChange={(e) => onChangeCategory(e.target.value === 'all' ? null : e.target.value)}
              className="bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans text-xs px-3.5 py-2 outline-none appearance-none pr-8 cursor-pointer rounded-xl transition-colors"
            >
              <option value="all" className="bg-[#0E0D16]">ALL CATEGORIES</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name} className="bg-[#0E0D16]">
                  {c.name}
                </option>
              ))}
            </select>
            <span className="absolute right-2.5 top-2.5 pointer-events-none text-[#9492AB] text-[10px]">
              ▼
            </span>
          </div>

          {/* Inflow/Outflow Filter */}
          <div className="flex items-center border border-white/10 bg-white/[0.02] p-1 rounded-xl">
            {['all', 'expense', 'income'].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTypeFilter(t)}
                className={`px-3 py-1 text-xs font-sans rounded-lg transition-all ${
                  activeTypeFilter === t
                    ? 'bg-white text-black font-medium shadow-sm'
                    : 'text-[#9492AB] hover:text-white'
                }`}
              >
                {t === 'all' ? 'All' : t === 'expense' ? 'Outflow' : 'Inflow'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 md:w-64">
            <IconSearch className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#9492AB]" />
            <input
              type="text"
              placeholder="Search notes, categories..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans text-xs pl-8 pr-3 py-2 outline-none rounded-xl transition-colors"
            />
          </div>

          {/* Add Transaction Button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-sans font-medium text-black bg-white hover:bg-white/90 rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)] whitespace-nowrap"
          >
            <IconPlus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Record</span>
          </button>
        </div>
      </div>

      {/* Ledger Table (Transparent sheer glass, blends with theme) */}
      <div className="mt-6 border border-white/10 bg-transparent rounded-2xl overflow-hidden overflow-x-auto backdrop-blur-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-[#9492AB] font-sans text-[11px] tracking-wider uppercase font-medium">
              <th className="py-3.5 px-4 font-medium">Date</th>
              <th className="py-3.5 px-4 font-medium">Type</th>
              <th className="py-3.5 px-4 font-medium">Category</th>
              <th className="py-3.5 px-4 font-medium">Note / Reference</th>
              <th className="py-3.5 px-4 font-medium text-right">Amount (INR)</th>
              <th className="py-3.5 px-4 font-medium text-center w-20">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#9492AB] font-sans text-xs">
                  No records matching the filter.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => {
                const isExpense = tx.type === 'expense';
                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-white/[0.03] transition-colors duration-150 group"
                  >
                    <td className="py-3.5 px-4 text-[#9492AB] whitespace-nowrap tabular-nums">
                      {formatDate(tx.date)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-sans px-2 py-0.5 rounded-full border ${
                          isExpense
                            ? 'border-white/10 text-[#9492AB] bg-white/[0.02]'
                            : 'border-[#2FD3F2]/40 text-[#2FD3F2] bg-[#2FD3F2]/10'
                        }`}
                      >
                        {isExpense ? (
                          <IconExpense className="w-3 h-3 text-[#9492AB]" />
                        ) : (
                          <IconIncome className="w-3 h-3 text-[#2FD3F2]" />
                        )}
                        <span>{tx.type}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-white font-medium whitespace-nowrap">
                      {tx.category}
                      {tx.confidence && tx.confidence < 0.85 && (
                        <span
                          title={`Parsed with ${(tx.confidence * 100).toFixed(0)}% confidence`}
                          className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#2FD3F2]/20 text-[#2FD3F2] border border-[#2FD3F2]/30"
                        >
                          Review
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#9492AB] font-sans max-w-md truncate">
                      {tx.note || '—'}
                    </td>
                    <td
                      className={`py-3.5 px-4 tabular-nums text-right font-medium whitespace-nowrap text-sm ${
                        isExpense ? 'text-white' : 'text-[#2FD3F2]'
                      }`}
                    >
                      {formatINR(tx.amount, { sign: true })}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onOpenEditModal(tx)}
                          title="Edit row"
                          className="p-1 text-[#9492AB] hover:text-white transition-colors"
                        >
                          <IconEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          title="Delete row"
                          className="p-1 text-[#9492AB] hover:text-[#F43F5E] transition-colors"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-between items-center text-xs font-sans text-[#9492AB] px-1">
        <span>Showing {filteredTransactions.length} transactions</span>
        <span>Amounts shown in INR (₹)</span>
      </div>
    </div>
  );
}
