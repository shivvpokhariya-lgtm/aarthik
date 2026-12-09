import React, { useState } from 'react';
import { IconSparkles, IconLock, IconCheck, IconArrowRight } from './Icons';

export default function LoginModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const payload = isLogin ? { email, password } : { email, password, name };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      onAuthSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Demo access failed');

      onAuthSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md border border-white/15 bg-[#0A0912]/95 backdrop-blur-2xl rounded-3xl p-7 sm:p-9 shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-[#2FD3F2]/15 blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center mb-7 relative z-10">
          <div className="flex items-baseline justify-center gap-1.5 mb-2">
            <span className="font-sans font-semibold text-3xl tracking-[-0.04em] text-white">
              aarthik
            </span>
            <span className="font-sans font-bold text-3xl text-[#2FD3F2] drop-shadow-[0_0_12px_rgba(47,211,242,0.8)]">
              .
            </span>
          </div>
          <p className="font-sans text-xs tracking-wider uppercase text-[#C8B6FF] font-medium">
            Access Your Private Local Vault
          </p>
          <p className="font-sans text-xs text-[#9492AB] mt-1">
            Zero cloud sync • Stored privately in SQLite on your device
          </p>
        </div>

        {/* Option 1: Instant Demo Vault (Recommended) */}
        <div className="mb-6 relative z-10">
          <button
            id="btn-demo-vault"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full group p-4 rounded-2xl border border-[#2FD3F2]/30 bg-[#2FD3F2]/10 hover:bg-[#2FD3F2]/20 text-left transition-all duration-200 flex items-center justify-between shadow-[0_0_20px_rgba(47,211,242,0.12)]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2FD3F2]/20 flex items-center justify-center text-[#2FD3F2] shrink-0">
                <IconSparkles className="w-4 h-4 stroke-current" />
              </div>
              <div>
                <p className="font-sans font-semibold text-xs sm:text-sm text-white flex items-center gap-2">
                  <span>Enter Demo Vault (Aarav Sharma)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2FD3F2]/20 text-[#2FD3F2]">Instant</span>
                </p>
                <p className="font-sans text-[11px] text-[#9492AB] mt-0.5">
                  Pre-seeded with INR transactions, UPI bills, and tax notes
                </p>
              </div>
            </div>
            <IconArrowRight className="w-4 h-4 text-[#2FD3F2] group-hover:translate-x-1 transition-transform shrink-0" />
          </button>
        </div>

        <div className="flex items-center gap-3 my-5 relative z-10">
          <div className="flex-1 h-px bg-white/10" />
          <span className="font-sans text-[11px] text-[#9492AB] uppercase tracking-wider">or sign in</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Tab switch between Sign In and Create */}
        <div className="flex border-b border-white/10 pb-2 mb-5 relative z-10">
          <button
            onClick={() => {
              setIsLogin(true);
              setError('');
            }}
            className={`flex-1 text-xs font-sans font-medium pb-2 border-b-2 transition-colors ${
              isLogin
                ? 'border-[#2FD3F2] text-white'
                : 'border-transparent text-[#9492AB] hover:text-white'
            }`}
          >
            Sign In to Existing Vault
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setError('');
            }}
            className={`flex-1 text-xs font-sans font-medium pb-2 border-b-2 transition-colors ${
              !isLogin
                ? 'border-[#2FD3F2] text-white'
                : 'border-transparent text-[#9492AB] hover:text-white'
            }`}
          >
            Create New Vault
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs font-sans text-[#F43F5E]">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 relative z-10">
          {!isLogin && (
            <div>
              <label className="block text-[11px] font-sans text-[#9492AB] uppercase tracking-wider mb-1">
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g. Priya Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
                className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-sans text-[#9492AB] uppercase tracking-wider mb-1">
              Email / Vault Identifier
            </label>
            <input
              type="email"
              placeholder="e.g. you@local.vault"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-sans text-[#9492AB] uppercase tracking-wider mb-1">
              Vault Password / PIN
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-3 rounded-xl bg-white hover:bg-white/90 disabled:opacity-50 text-black font-sans text-xs font-semibold tracking-tight transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {loading ? 'Decrypting Vault...' : isLogin ? 'Unlock Vault' : 'Initialize Local Vault'}
          </button>
        </form>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9492AB] hover:text-white text-xs font-sans"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
