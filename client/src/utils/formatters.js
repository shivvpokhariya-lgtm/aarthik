/**
 * Formats a number into Indian Rupee format (e.g. ₹1,25,000)
 * Uses en-IN locale which splits in thousands, then lakhs and crores.
 */
export function formatINR(amount, options = {}) {
  const { showDecimals = false, sign = false } = options;
  const num = Number(amount) || 0;
  const absNum = Math.abs(num);

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: showDecimals ? 2 : 0,
    minimumFractionDigits: showDecimals ? 2 : 0,
  }).format(absNum);

  const prefix = sign ? (num > 0 ? '+₹' : num < 0 ? '-₹' : '₹') : '₹';
  return `${prefix}${formatted}`;
}

/**
 * Formats date into standard Indian/Clean format: "14 Oct 2026"
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Month-Year label: "October 2026"
 */
export function formatMonthYear(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });
}
