/** Shared input validation for all API routes. */

export const MAX_AMOUNT = 1_000_000_000; // ₹100 crore sanity ceiling per entry

export const SOURCE_WHITELIST = new Set([
  'manual', 'statement', 'receipt', 'pdf', 'upload', 'api',
]);

/** '2026-10' style month key */
export function isValidMonthKey(value) {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  return year >= 2000 && year <= 2100;
}

/** Real calendar date in YYYY-MM-DD form (rejects 2026-02-30 etc.) */
export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const m = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(value);
  if (!m) return false;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`);
  return (
    d.getUTCFullYear() === Number(m[1]) &&
    d.getUTCMonth() + 1 === Number(m[2]) &&
    d.getUTCDate() === Number(m[3])
  );
}

/** Finite positive amount within sanity ceiling, or null */
export function cleanAmount(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > MAX_AMOUNT) return null;
  return Math.abs(n);
}

/** Non-empty trimmed string capped at maxLen, or null */
export function cleanText(value, maxLen = 200) {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (!s) return null;
  return s.slice(0, maxLen);
}

export function cleanSource(value) {
  const s = String(value || 'manual').trim().toLowerCase();
  return SOURCE_WHITELIST.has(s) ? s : 'manual';
}

export function cleanConfidence(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 1) return 1.0;
  return n;
}
