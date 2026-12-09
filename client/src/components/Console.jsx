import React, { useState, useEffect, useRef } from 'react';
import RibbonGlow from './RibbonGlow';
import MoneyField from './MoneyField';
import TransactionLedger from './TransactionLedger';
import TransactionModal from './TransactionModal';
import StatementUpload from './StatementUpload';
import BudgetCharts from './BudgetCharts';
import TaxNotes from './TaxNotes';
import AskAarthik from './AskAarthik';
import DeleteAccountModal from './DeleteAccountModal';
import { formatINR } from '../utils/formatters';
import { IconUser, IconLogOut, IconTrash, IconSparkles } from './Icons';

/**
 * Console — the operational app, visible only after login.
 * Each feature lives in its own dedicated section, switched via the top nav.
 * The public landing page (LandingPage.jsx) carries no product UI.
 */

const TABS = [
  { id: 'transactions', label: 'Ledger' },
  { id: 'upload', label: 'Upload' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'tax', label: 'Tax Notes' },
  { id: 'ai', label: 'Ask Aarthik', icon: IconSparkles },
];

function ConsoleHeader({ user, activeTab, onSwitchTab, onLogout, onOpenDeleteModal }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 40) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        setVisible(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        setVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 w-full bg-transparent border-none transition-all duration-700 ease-out select-none pointer-events-auto ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-full px-4 sm:px-8 md:px-12 h-16 sm:h-20 flex items-center justify-between gap-4 min-w-0">
        {/* Brand — clicking returns to the Ledger section */}
        <div
          onClick={() => onSwitchTab('transactions')}
          className="flex items-baseline gap-1.5 shrink-0 cursor-pointer group"
        >
          <span className="font-sans font-semibold text-xl sm:text-2xl tracking-[-0.04em] text-white group-hover:text-white/90 transition-colors">
            aarthik
          </span>
          <span className="font-sans font-bold text-xl sm:text-2xl text-[#2FD3F2] drop-shadow-[0_0_12px_rgba(47,211,242,0.8)]">
            .
          </span>
          <span className="hidden lg:inline-block ml-2 font-sans text-[11px] tracking-[0.2em] text-[#9492AB] uppercase font-normal">
            console
          </span>
        </div>

        {/* Center: Feature Section Switcher */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1 flex-1 min-w-0 justify-center">
          {TABS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onSwitchTab(item.id)}
                className={`relative px-2.5 sm:px-3.5 py-1.5 text-xs font-sans transition-all duration-200 flex items-center gap-1.5 shrink-0 rounded-lg ${
                  isActive
                    ? 'text-[#2FD3F2] bg-[#2FD3F2]/15 font-medium border border-[#2FD3F2]/30 shadow-[0_0_15px_rgba(47,211,242,0.15)]'
                    : 'text-[#9492AB] hover:text-[#F8F7FF] hover:bg-white/5 border border-transparent'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 stroke-current" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: User Account / Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 text-xs font-sans rounded-full border border-white/10 bg-white/5 hover:border-white/20 transition-colors duration-200"
            >
              <IconUser className="w-3.5 h-3.5 text-[#9492AB]" />
              <span className="hidden md:inline text-white text-xs">{user?.name || 'Local Vault'}</span>
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 mt-2 w-64 bg-[#0A0912]/95 border border-white/15 shadow-2xl p-2 z-50 text-xs font-sans rounded-2xl backdrop-blur-2xl"
                onMouseLeave={() => setProfileOpen(false)}
              >
                <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                  <p className="text-white font-medium text-xs">{user?.name || 'Local User'}</p>
                  <p className="text-[#9492AB] text-[11px] truncate">{user?.email || 'vault@local.aarthik'}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-[#2FD3F2]/10 text-[#2FD3F2] border border-[#2FD3F2]/30">
                    LOCAL SQLITE VAULT
                  </span>
                </div>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onOpenDeleteModal();
                  }}
                  className="w-full text-left px-3 py-2 text-[#F43F5E] hover:bg-[#F43F5E]/10 rounded-xl flex items-center gap-2 transition-colors duration-150"
                >
                  <IconTrash className="w-3.5 h-3.5" />
                  <span>Purge Vault &amp; Reset</span>
                </button>

                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-[#9492AB] hover:text-white hover:bg-white/5 rounded-xl flex items-center gap-2 transition-colors duration-150"
                >
                  <IconLogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default function Console({ user, token, onLogout }) {
  // Active feature section
  const [activeTab, setActiveTab] = useState('transactions');

  // Ledger state & filters
  const [selectedMonth, setSelectedMonth] = useState('2026-10');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ income: 0, expenses: 0, remaining: 0 });
  const [categories, setCategories] = useState([]);
  const [availableMonths, setAvailableMonths] = useState([]);

  // Modals
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Load core financial data on auth or month change
  useEffect(() => {
    if (token) {
      fetchMonths();
      fetchCategories();
      fetchSummary();
      fetchTransactions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, selectedMonth, selectedCategory, searchQuery]);

  const fetchMonths = async () => {
    try {
      const res = await fetch('/api/transactions/months', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.months) {
        setAvailableMonths(data.months);
        if (data.months.length > 0 && !data.months.includes(selectedMonth)) {
          setSelectedMonth(data.months[0]);
        }
      }
    } catch (e) {
      console.error('Error fetching months:', e);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/transactions/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
    } catch (e) {
      console.error('Error fetching categories:', e);
    }
  };

  const fetchSummary = async () => {
    try {
      const monthQuery = selectedMonth && selectedMonth !== 'all' ? `?month=${selectedMonth}` : '';
      const res = await fetch(`/api/transactions/summary${monthQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.summary) setSummary(data.summary);
    } catch (e) {
      console.error('Error fetching summary:', e);
    }
  };

  const fetchTransactions = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedMonth && selectedMonth !== 'all') params.append('month', selectedMonth);
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);

      const res = await fetch(`/api/transactions?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.transactions) setTransactions(data.transactions);
    } catch (e) {
      console.error('Error fetching transactions:', e);
    }
  };

  const refreshAll = () => {
    fetchTransactions();
    fetchSummary();
    fetchCategories();
    fetchMonths();
  };

  // Transaction CRUD
  const handleSaveTransaction = async (txData) => {
    try {
      const isEdit = !!editingTransaction;
      const url = isEdit ? `/api/transactions/${editingTransaction.id}` : '/api/transactions';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(txData),
      });

      if (!res.ok) throw new Error('Failed to save transaction');

      setIsTxModalOpen(false);
      setEditingTransaction(null);
      refreshAll();
    } catch (e) {
      console.error('Save error:', e);
      alert(e.message);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction movement permanently?')) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete transaction');
      fetchTransactions();
      fetchSummary();
    } catch (e) {
      console.error('Delete error:', e);
      alert(e.message);
    }
  };

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeLabel = (TABS.find((t) => t.id === activeTab) || {}).label || '';

  return (
    <div className="min-h-screen bg-black text-[#F8F7FF] flex flex-col relative w-full max-w-full overflow-x-hidden font-sans">
      {/* Ambient background (no intro animation inside the console) */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-100">
        <RibbonGlow />
      </div>

      <ConsoleHeader
        user={user}
        activeTab={activeTab}
        onSwitchTab={switchTab}
        onLogout={onLogout}
        onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
      />

      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-24 sm:pt-28 pb-20">
        {/* Console Title & Summary Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#2FD3F2]/30 bg-[#2FD3F2]/10 text-[#2FD3F2] font-sans text-xs tracking-wider uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2FD3F2] animate-pulse" />
              <span>OPERATIONAL WORKSPACE</span>
            </div>
            <h2 className="font-sans font-semibold text-3xl sm:text-5xl text-white tracking-[-0.04em]">
              Financial Console
            </h2>
            <p className="font-sans text-sm text-[#9492AB] mt-2">
              Isolated SQLite Database • Local Ledger • No Remote Telemetry
            </p>
          </div>

          {/* Quick Net Surplus & Cash Metric (Sheer Glass, Blended Seamlessly) */}
          <div className="flex items-center gap-4 sm:gap-6 bg-white/[0.02] border border-white/10 p-4 sm:p-5 rounded-2xl backdrop-blur-xl">
            <div>
              <p className="font-sans text-[10px] text-[#9492AB] tracking-widest uppercase font-medium">NET REMAINING</p>
              <p className="font-sans font-semibold text-xl sm:text-2xl text-white tabular-nums">
                {formatINR(summary.remaining)}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-sans text-[10px] text-[#2FD3F2] tracking-widest uppercase font-medium">INFLOW</p>
              <p className="font-sans font-medium text-sm text-[#2FD3F2] tabular-nums">
                {formatINR(summary.income)}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-sans text-[10px] text-[#C8B6FF] tracking-widest uppercase font-medium">OUTFLOW</p>
              <p className="font-sans font-medium text-sm text-[#C8B6FF] tabular-nums">
                {formatINR(summary.expenses)}
              </p>
            </div>
          </div>
        </div>

        {/* Active Feature Section — each feature gets its own dedicated section */}
        <section
          key={activeTab}
          id={`section-${activeTab}`}
          className="rounded-3xl border border-white/10 bg-white/[0.015] backdrop-blur-2xl p-4 sm:p-8 min-h-[500px] shadow-2xl animate-fade-in"
        >
          <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-[#9492AB] mb-6">
            Section — {activeLabel}
          </p>

          {/* SECTION: LEDGER */}
          {activeTab === 'transactions' && (
            <>
              <MoneyField
                income={summary.income}
                expenses={summary.expenses}
                remaining={summary.remaining}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                isOverBudget={summary.remaining < 0}
              />
              <div className="border-t border-white/10" />
              <TransactionLedger
                transactions={transactions}
                selectedMonth={selectedMonth}
                onChangeMonth={setSelectedMonth}
                availableMonths={availableMonths}
                selectedCategory={selectedCategory}
                onChangeCategory={setSelectedCategory}
                categories={categories}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenAddModal={() => {
                  setEditingTransaction(null);
                  setIsTxModalOpen(true);
                }}
                onOpenEditModal={(tx) => {
                  setEditingTransaction(tx);
                  setIsTxModalOpen(true);
                }}
                onDeleteTransaction={handleDeleteTransaction}
              />
            </>
          )}

          {/* SECTION: STATEMENT UPLOAD */}
          {activeTab === 'upload' && (
            <StatementUpload
              token={token}
              onUploadSuccess={() => {
                refreshAll();
                setActiveTab('transactions');
              }}
            />
          )}

          {/* SECTION: CATEGORY BUDGETS */}
          {activeTab === 'budgets' && (
            <BudgetCharts
              token={token}
              selectedMonth={selectedMonth}
              onChangeMonth={setSelectedMonth}
              availableMonths={availableMonths}
              onBudgetUpdated={() => {
                fetchSummary();
                fetchCategories();
              }}
            />
          )}

          {/* SECTION: TAX NOTES */}
          {activeTab === 'tax' && <TaxNotes token={token} />}

          {/* SECTION: ASK AARTHIK (AI) */}
          {activeTab === 'ai' && (
            <AskAarthik token={token} selectedMonth={selectedMonth} />
          )}
        </section>
      </main>

      {/* Transaction Add / Edit Modal */}
      {isTxModalOpen && (
        <TransactionModal
          isOpen={isTxModalOpen}
          onClose={() => {
            setIsTxModalOpen(false);
            setEditingTransaction(null);
          }}
          onSave={handleSaveTransaction}
          transaction={editingTransaction}
          categories={categories}
        />
      )}

      {/* Delete / Reset Account Modal */}
      {isDeleteModalOpen && (
        <DeleteAccountModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          token={token}
          onAccountDeleted={() => {
            setIsDeleteModalOpen(false);
            onLogout();
          }}
        />
      )}
    </div>
  );
}
