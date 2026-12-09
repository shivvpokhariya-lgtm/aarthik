import React, { useState } from 'react';
import { formatINR } from '../utils/formatters';
import {
  IconUpload,
  IconCheck,
  IconAlert,
  IconTrash,
  IconEdit,
} from './Icons';

export default function StatementUpload({ token, onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [pasteText, setPasteText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [parsedRows, setParsedRows] = useState([]);
  const [statusMessage, setStatusMessage] = useState(null);

  const sampleCSV = `Date,Description,Amount,Type
2026-10-09,Swiggy Gourmet Feast,1240,Debit
2026-10-10,Zepto Organic Milk & Butter,560,Debit
2026-10-10,Uber Premier to Indiranagar,420,Debit
2026-10-11,Monthly Freelance UI Milestone,35000,Credit
2026-10-11,Cult.fit Subscription,2500,Debit`;

  const handleParse = async (rawContent = null) => {
    setIsParsing(true);
    setStatusMessage(null);

    try {
      const formData = new FormData();
      if (file && !rawContent) {
        formData.append('statementFile', file);
      } else {
        formData.append('rawText', rawContent || pasteText);
      }

      const res = await fetch('/api/upload/parse', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Parsing failed');

      setParsedRows(data.rows.map((r) => ({ ...r, included: true })));
      setStatusMessage({
        type: 'success',
        text: `Extracted ${data.rows.length} rows. Please review below before committing to ledger.`,
      });
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message });
    } finally {
      setIsParsing(false);
    }
  };

  const handleRowChange = (index, field, value) => {
    setParsedRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleToggleRow = (index) => {
    setParsedRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], included: !updated[index].included };
      return updated;
    });
  };

  const handleRemoveRow = (index) => {
    setParsedRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirmSave = async () => {
    const includedRows = parsedRows.filter((r) => r.included);
    if (includedRows.length === 0) {
      setStatusMessage({ type: 'error', text: 'No rows selected to save.' });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/upload/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rows: includedRows }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to commit rows.');

      setStatusMessage({
        type: 'success',
        text: data.message,
      });
      setParsedRows([]);
      setFile(null);
      setPasteText('');
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-6 font-sans">
      {/* Privacy Notice Banner */}
      <div className="mb-8 p-5 border border-white/10 bg-white/[0.02] rounded-2xl flex items-start gap-3.5 backdrop-blur-md">
        <div className="text-[#2FD3F2] mt-0.5 shrink-0">
          <IconCheck className="w-5 h-5 stroke-[2]" />
        </div>
        <div>
          <h3 className="font-sans font-medium text-xs uppercase tracking-wider text-white">
            Strict Local Privacy: No Bank Connection, Ever.
          </h3>
          <p className="text-[#9492AB] text-xs mt-1 leading-relaxed">
            Aarthik processes statement files completely in-memory on your local machine.
            Your bank logins, account numbers, and credentials are never touched or requested.
          </p>
        </div>
      </div>

      {/* Input Options (File Upload & Quick Paste) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload File */}
        <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-7 rounded-2xl flex flex-col justify-between backdrop-blur-md">
          <div>
            <h4 className="font-sans font-semibold text-lg text-white mb-1">
              Upload Statement File
            </h4>
            <p className="text-[#9492AB] text-xs mb-4">
              Select a CSV statement or export from your bank or UPI app.
            </p>

            <div className="border border-dashed border-white/15 hover:border-[#2FD3F2]/50 p-6 text-center cursor-pointer transition-colors relative bg-white/[0.015] rounded-xl group">
              <input
                type="file"
                accept=".csv,.txt"
                onChange={(e) => setFile(e.target.files[0] || null)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <IconUpload className="w-6 h-6 mx-auto text-[#9492AB] group-hover:text-[#2FD3F2] transition-colors mb-2" />
              <p className="font-sans text-xs text-white font-medium">
                {file ? file.name : 'Click to select CSV / TXT file'}
              </p>
              <p className="font-sans text-[11px] text-[#9492AB] mt-1">
                Max file size: 10MB • Processed on-device
              </p>
            </div>
          </div>

          <button
            onClick={() => handleParse()}
            disabled={!file || isParsing}
            className="mt-6 w-full py-2.5 text-xs font-sans font-semibold text-black bg-white hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isParsing ? 'Parsing Statement...' : 'Parse & Review File'}
          </button>
        </div>

        {/* Paste Raw Statement / Receipt */}
        <div className="border border-white/10 bg-white/[0.02] p-6 sm:p-7 rounded-2xl flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-sans font-semibold text-lg text-white">
                Paste Statement or Receipt
              </h4>
              <button
                type="button"
                onClick={() => setPasteText(sampleCSV)}
                className="text-xs font-sans text-[#2FD3F2] hover:underline"
              >
                Insert Sample Data
              </button>
            </div>
            <p className="text-[#9492AB] text-xs mb-3">
              Paste rows from Excel, email receipts, or statement lines.
            </p>

            <textarea
              rows={5}
              placeholder="e.g. 2026-10-10, Swiggy Food Delivery, 840, Debit..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 focus:border-[#2FD3F2] text-white font-sans text-xs p-3 outline-none resize-none rounded-xl transition-colors"
            />
          </div>

          <button
            onClick={() => handleParse()}
            disabled={!pasteText.trim() || isParsing}
            className="mt-6 w-full py-2.5 text-xs font-sans font-semibold text-black bg-white hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isParsing ? 'Analyzing Rows...' : 'Parse & Review Text'}
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`mt-6 p-4 text-xs font-sans rounded-xl border ${
            statusMessage.type === 'error'
              ? 'border-[#F43F5E]/40 text-[#F43F5E] bg-[#F43F5E]/10'
              : 'border-[#2FD3F2]/40 text-[#2FD3F2] bg-[#2FD3F2]/10'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Review Screen — Nothing is saved until confirmed */}
      {parsedRows.length > 0 && (
        <div className="mt-10 border border-white/10 bg-white/[0.02] p-6 sm:p-7 rounded-2xl backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-4">
            <div>
              <h3 className="font-sans font-semibold text-xl text-white">
                Review Extracted Rows
              </h3>
              <p className="text-[#9492AB] text-xs font-sans mt-0.5">
                Review amounts and auto-categorized tags. Uncheck rows you do not wish to import.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-sans text-xs text-[#9492AB]">
                {parsedRows.filter((r) => r.included).length} of {parsedRows.length} selected
              </span>
              <button
                onClick={handleConfirmSave}
                disabled={isSaving}
                className="px-5 py-2 text-xs font-sans font-semibold text-black bg-white hover:bg-white/90 disabled:opacity-50 rounded-full transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {isSaving ? 'Committing...' : 'Confirm & Commit to Ledger'}
              </button>
            </div>
          </div>

          {/* Table of Parsed Rows */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="border-b border-white/10 text-[#9492AB] text-[11px] uppercase tracking-wider font-medium">
                  <th className="py-2.5 px-3 w-8">Inc</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Note / Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                  <th className="py-2.5 px-3 text-center">Confidence</th>
                  <th className="py-2.5 px-3 text-center w-12">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {parsedRows.map((row, idx) => {
                  const isLowConfidence = row.confidence < 0.85;
                  return (
                    <tr
                      key={row.tempId || idx}
                      className={`hover:bg-white/[0.03] transition-colors ${
                        !row.included ? 'opacity-40' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={row.included}
                          onChange={() => handleToggleRow(idx)}
                          className="accent-[#2FD3F2] cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => handleRowChange(idx, 'date', e.target.value)}
                          className="bg-white/[0.03] border border-white/10 rounded px-2 py-1 text-xs text-white font-sans"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.note}
                          onChange={(e) => handleRowChange(idx, 'note', e.target.value)}
                          className="w-full bg-white/[0.03] border border-white/10 rounded px-2 py-1 text-xs text-white font-sans"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={row.category}
                          onChange={(e) => handleRowChange(idx, 'category', e.target.value)}
                          className="bg-white/[0.03] border border-white/10 rounded px-2 py-1 text-xs text-white font-sans"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={row.type}
                          onChange={(e) => handleRowChange(idx, 'type', e.target.value)}
                          className="bg-[#0E0D16] border border-white/10 rounded px-2 py-1 text-xs text-white font-sans"
                        >
                          <option value="expense">Expense</option>
                          <option value="income">Income</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <input
                          type="number"
                          value={row.amount}
                          onChange={(e) => handleRowChange(idx, 'amount', Number(e.target.value))}
                          className="w-24 bg-white/[0.03] border border-white/10 rounded px-2 py-1 text-xs text-right text-white font-sans tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {isLowConfidence ? (
                          <span
                            title="Auto-categorized with low confidence — please verify"
                            className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border border-[#F43F5E]/30 text-[#F43F5E] bg-[#F43F5E]/10"
                          >
                            <IconAlert className="w-3 h-3" />
                            <span>{(row.confidence * 100).toFixed(0)}%</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#9492AB]">
                            {(row.confidence * 100).toFixed(0)}%
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => handleRemoveRow(idx)}
                          className="text-[#9492AB] hover:text-[#F43F5E] transition-colors"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
