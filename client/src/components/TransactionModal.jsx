import React, { useState, useEffect } from 'react';
import { IconClose } from './Icons';

const CATEGORIES = [
  'Rent & Housing',
  'Groceries & Essentials',
  'Food & Dining',
  'Fuel & Transport',
  'Subscriptions & Bills',
  'Health & Wellness',
  'Electronics & Work',
  'Personal & Leisure',
  'Salary',
  'Freelance',
  'Investment Return',
  'Other',
];

export default function TransactionModal({
  isOpen,
  onClose,
  onSave,
  transaction = null,
  categories = [],
}) {
  // Local calendar date (not UTC) so the default is correct in IST late-night hours
  const todayLocal = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: 'Food & Dining',
    date: todayLocal(),
    note: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (transaction) {
      setFormData({
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        date: transaction.date,
        note: transaction.note || '',
      });
    } else {
      setFormData({
        amount: '',
        type: 'expense',
        category: 'Food & Dining',
        date: todayLocal(),
        note: '',
      });
    }
    setError('');
  }, [transaction, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('Please specify a valid amount.');
      return;
    }
    if (!formData.category) {
      setError('Category is required.');
      return;
    }
    if (!formData.date) {
      setError('Date is required.');
      return;
    }

    onSave({
      ...formData,
      amount: Number(formData.amount),
    });
  };

  const categoryOptions = categories.length > 0 ? categories.map((c) => c.name) : CATEGORIES;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0A0912]/95 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl relative"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <h2 className="font-sans font-semibold text-xl text-white">
              {transaction ? 'Edit Transaction' : 'Record Transaction'}
            </h2>
            <p className="font-sans text-xs text-[#9492AB] mt-0.5">
              Recorded in your local private ledger — never leaves this device
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#9492AB] hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/5"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 text-xs font-sans text-[#F43F5E] bg-[#F43F5E]/10 border border-[#F43F5E]/20 p-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm font-sans">
          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.03] border border-white/10 rounded-2xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'expense' })}
              className={`py-2 text-xs font-sans font-medium rounded-xl transition-all ${
                formData.type === 'expense'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-[#9492AB] hover:text-white'
              }`}
            >
              Outflow (Expense)
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'income' })}
              className={`py-2 text-xs font-sans font-medium rounded-xl transition-all ${
                formData.type === 'income'
                  ? 'bg-[#2FD3F2] text-black shadow-[0_0_15px_rgba(47,211,242,0.4)]'
                  : 'text-[#9492AB] hover:text-white'
              }`}
            >
              Inflow (Income)
            </button>
          </div>

          {/* Amount (INR) */}
          <div>
            <label className="block text-xs font-sans uppercase tracking-wider text-[#9492AB] mb-1.5 font-medium">
              Amount (₹ INR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 font-sans font-medium text-[#9492AB]">₹</span>
              <input
                type="number"
                step="any"
                required
                placeholder="2,500"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans pl-8 pr-3.5 py-2 text-sm rounded-xl outline-none transition-colors tabular-nums"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-sans uppercase tracking-wider text-[#9492AB] mb-1.5 font-medium">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans px-3.5 py-2 text-sm rounded-xl outline-none transition-colors"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0E0D16] text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-sans uppercase tracking-wider text-[#9492AB] mb-1.5 font-medium">
              Date
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans px-3.5 py-2 text-sm rounded-xl outline-none transition-colors"
            />
          </div>

          {/* Note / Description */}
          <div>
            <label className="block text-xs font-sans uppercase tracking-wider text-[#9492AB] mb-1.5 font-medium">
              Note / Reference
            </label>
            <input
              type="text"
              placeholder="e.g. Swiggy gourmet dinner, Indiranagar rent"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans px-3.5 py-2 text-sm rounded-xl outline-none transition-colors"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-sans text-[#9492AB] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-sans font-semibold text-black bg-white hover:bg-white/90 rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.25)] hover:scale-105 active:scale-95"
            >
              {transaction ? 'Save Changes' : 'Record Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
