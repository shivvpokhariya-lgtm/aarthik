import React, { useState } from 'react';
import { IconClose, IconAlert } from './Icons';

export default function DeleteAccountModal({
  isOpen,
  onClose,
  onAccountDeleted,
  token,
}) {
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (confirmText.toLowerCase() !== 'delete') return;
    setIsDeleting(true);
    setError('');

    try {
      const res = await fetch('/api/auth/delete-account', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete account');
      }

      if (onAccountDeleted) onAccountDeleted();
    } catch (e) {
      setError(e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#0A0912]/95 border border-[#F43F5E]/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_60px_rgba(244,63,94,0.15)] backdrop-blur-2xl relative"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2 text-[#F43F5E]">
            <IconAlert className="w-4 h-4" />
            <h2 className="font-sans font-semibold text-lg text-white">Permanent Vault Purge</h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#9492AB] hover:text-white p-1 rounded-full transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[#E2E0F0] text-xs font-sans leading-relaxed mb-4">
          This will permanently purge your local user profile, all recorded transactions, category budgets, statement uploads, and AI chat logs from your machine's SQLite database. This action is irreversible.
        </p>

        {error && (
          <div className="mb-4 text-xs font-sans text-[#F43F5E] bg-[#F43F5E]/10 border border-[#F43F5E]/20 p-2.5 rounded-xl">
            {error}
          </div>
        )}

        <p className="font-sans text-xs text-[#9492AB] uppercase tracking-wider mb-2 font-medium">
          Type <span className="text-white font-bold">DELETE</span> to confirm:
        </p>

        <input
          type="text"
          placeholder="DELETE"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="w-full bg-white/[0.03] border border-white/15 focus:border-[#F43F5E] text-white font-sans text-xs px-3.5 py-2.5 rounded-xl outline-none mb-6 transition-colors uppercase tracking-wider"
        />

        <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-sans text-[#9492AB] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={confirmText.toLowerCase() !== 'delete' || isDeleting}
            onClick={handleConfirm}
            className="px-5 py-2.5 text-xs font-sans font-semibold text-white bg-[#F43F5E] hover:bg-[#e03150] disabled:opacity-30 disabled:cursor-not-allowed rounded-full transition-all shadow-[0_0_20px_rgba(244,63,94,0.3)]"
          >
            {isDeleting ? 'Purging Local Vault...' : 'Permanently Purge Vault'}
          </button>
        </div>
      </div>
    </div>
  );
}
