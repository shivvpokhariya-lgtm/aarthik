import React, { useState, useEffect, useRef } from 'react';
import { IconSparkles, IconTrash } from './Icons';

export default function AskAarthik({ token, selectedMonth }) {
  const [messages, setMessages] = useState([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [warnings, setWarnings] = useState([]);
  const [hasDisclosedAI, setHasDisclosedAI] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const chatBottomRef = useRef(null);

  // Suggested prompts
  const samplePrompts = [
    'How much did I spend on food and dining?',
    'Give me a monthly summary of my inflows and outflows',
    'Which categories are over budget this month?',
    'Where did most of my money go recently?',
  ];

  // Load chat history, budget warnings & AI mode on mount / month change
  useEffect(() => {
    if (token) {
      fetchHistory();
      fetchWarnings();
      fetchAiStatus();
    }
  }, [selectedMonth, token]);

  const fetchAiStatus = async () => {
    try {
      const res = await fetch('/api/ai/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.mode) setAiStatus(data);
    } catch (e) {
      console.error('AI status error:', e);
    }
  };

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/ai/history', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.history) {
        setMessages(data.history);
        if (data.history.length > 0) setHasDisclosedAI(true);
      }
    } catch (e) {
      console.error('History load error:', e);
    }
  };

  const fetchWarnings = async () => {
    try {
      const res = await fetch(`/api/ai/budget-warnings?month=${selectedMonth || ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.warnings) {
        setWarnings(data.warnings);
      }
    } catch (e) {
      console.error('Warnings load error:', e);
    }
  };

  const handleAsk = async (questionText = null) => {
    const q = questionText || inputQuestion;
    if (!q || !q.trim() || isLoading) return;

    const userMessage = { role: 'user', content: q.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInputQuestion('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: q.trim(), month: selectedMonth }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get answer');

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.answer, mode: data.mode },
      ]);
      setHasDisclosedAI(true);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to query your ledger right now. Please verify your connection.',
          mode: 'error',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    try {
      await fetch('/api/ai/history', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages([]);
      setHasDisclosedAI(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-6 font-sans">
      {/* Title & Role description */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between pb-4 border-b border-white/10 gap-2">
        <div>
          <h2 className="font-sans font-semibold text-2xl text-white">
            Ask Aarthik
          </h2>
          <p className="text-[#9492AB] text-xs font-sans mt-0.5">
            AI accounting assistant • Answers derived exclusively from your local SQL ledger.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs font-sans text-[#9492AB] hover:text-[#F43F5E] transition-colors"
          >
            <IconTrash className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Honest AI Mode Notice — reflects the real backend mode, not a fixed claim */}
      <div className="py-2.5 text-xs font-sans text-[#9492AB] border-b border-white/5 flex items-center justify-between gap-3 flex-wrap">
        <span className="font-medium text-[#2FD3F2]">AI ASSISTANT (STRICT LOCAL SQL COMPUTATION)</span>
        {aiStatus ? (
          aiStatus.mode === 'live' ? (
            <span title="Figures are computed on your device; only masked question text is sent to the provider for wording.">
              FIGURES COMPUTED LOCALLY • WORDING VIA {aiStatus.provider.toUpperCase()}
            </span>
          ) : (
            <span>NO DATA TRANSMITTED OUTSIDE YOUR DEVICE</span>
          )
        ) : (
          <span>CHECKING AI MODE…</span>
        )}
      </div>

      {/* Explanatory Budget Warnings in Plain English Sentences (Sheer Glass, High Contrast) */}
      {warnings.length > 0 && (
        <div className="my-6 space-y-2.5">
          {warnings.map((w, idx) => (
            <div
              key={idx}
              className={`p-3.5 text-xs font-sans rounded-xl border flex items-start gap-2.5 backdrop-blur-md ${
                w.level === 'critical'
                  ? 'border-[#F43F5E]/40 text-white bg-[#F43F5E]/10'
                  : 'border-[#2FD3F2]/40 text-white bg-[#2FD3F2]/10'
              }`}
            >
              <span className="text-[#2FD3F2] font-bold text-sm leading-none">•</span>
              <p className="flex-1 font-medium leading-relaxed">{w.sentence}</p>
            </div>
          ))}
        </div>
      )}

      {/* Conversation Thread (Translucent Crystalline Sheer Glass, NO Black Box) */}
      <div className="mt-6 border border-white/10 bg-white/[0.015] rounded-2xl p-4 sm:p-6 min-h-[360px] max-h-[520px] overflow-y-auto space-y-4 backdrop-blur-md">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <div className="w-12 h-12 rounded-2xl border border-[#2FD3F2]/30 bg-[#2FD3F2]/10 flex items-center justify-center text-[#2FD3F2] mb-3">
              <IconSparkles className="w-6 h-6 stroke-current" />
            </div>
            <h3 className="font-sans font-semibold text-lg text-white mb-1">
              Ask questions about your finances
            </h3>
            <p className="text-[#9492AB] text-xs font-sans max-w-sm mb-6 leading-relaxed">
              Aarthik only references numbers already calculated from your transactions. It does not estimate or guess unrecorded figures.
            </p>

            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {samplePrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleAsk(p)}
                  className="text-xs font-sans px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#2FD3F2]/40 text-[#9492AB] hover:text-white transition-colors text-left"
                >
                  "{p}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={idx}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="font-sans text-[11px] text-[#9492AB] mb-1 font-medium">
                  {isUser ? 'YOU' : 'AARTHIK ASSISTANT'}
                </div>
                <div
                  className={`max-w-xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap rounded-2xl border font-sans ${
                    isUser
                      ? 'bg-white/10 text-white border-white/20'
                      : 'bg-white/[0.03] text-[#F8F7FF] border-white/10 backdrop-blur-md shadow-lg'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })
        )}
        {isLoading && (
          <div className="flex flex-col items-start">
            <span className="font-sans text-[11px] text-[#9492AB] mb-1 font-medium">
              AARTHIK ASSISTANT
            </span>
            <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl text-[#2FD3F2] text-xs font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2FD3F2] animate-pulse" />
              <span>Computing exact figures from SQL ledger...</span>
            </div>
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          placeholder="Ask e.g. How much did I spend on dining last month?"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          disabled={isLoading}
          maxLength={1000}
          className="flex-1 bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans text-xs sm:text-sm px-4 py-3 outline-none rounded-xl transition-colors"
        />
        <button
          type="submit"
          disabled={!inputQuestion.trim() || isLoading}
          className="px-6 py-3 text-xs font-sans font-semibold text-black bg-white hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
