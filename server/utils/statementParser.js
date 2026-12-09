import { isValidDateString } from './validate.js';

/**
 * Parses a date string from an Indian bank statement into YYYY-MM-DD.
 * Handles DD/MM/YYYY and DD-MM-YYYY explicitly because JS `new Date()`
 * misreads them as MM/DD/YYYY (12/10/2026 -> Dec 10 instead of 12 Oct).
 * Returns null when the date cannot be understood.
 */
export function parseStatementDate(raw) {
  if (!raw) return null;
  const s = String(raw).trim();

  // DD/MM/YYYY or DD-MM-YYYY (Indian statement convention)
  let m = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})$/.exec(s);
  if (m) {
    let yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
    const iso = `${yyyy}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    return isValidDateString(iso) ? iso : null;
  }

  // Already ISO
  if (isValidDateString(s)) return s;

  // "Oct 04" / "Oct 04 2026" style
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];

  return null;
}

/**
 * Heuristic auto-categorizer and confidence scorer for Indian financial statements
 */
const CATEGORY_RULES = [
  {
    category: 'Food & Dining',
    keywords: ['swiggy', 'zomato', 'starbucks', 'blue tokai', 'third wave', 'coffee', 'restaurant', 'cafe', 'mcdonald', 'burger', 'pizza', 'biryani', 'toit', 'chai point'],
    type: 'expense'
  },
  {
    category: 'Groceries & Essentials',
    keywords: ['blinkit', 'zepto', 'bigbasket', 'nature basket', 'supermarket', 'dmart', 'kirana', 'spencers', 'instamart', 'provision', 'organic'],
    type: 'expense'
  },
  {
    category: 'Rent & Housing',
    keywords: ['rent', 'landlord', 'society', 'maintenance', 'apartment', 'indiranagar', 'flat', 'housing'],
    type: 'expense'
  },
  {
    category: 'Fuel & Transport',
    keywords: ['shell', 'petrol', 'fuel', 'hpcl', 'iocl', 'bpcl', 'uber', 'ola', 'fastag', 'toll', 'namma metro', 'metro', 'auto', 'rapido'],
    type: 'expense'
  },
  {
    category: 'Subscriptions & Bills',
    keywords: ['bescom', 'electricity', 'act fibernet', 'airtel', 'jio', 'broadband', 'netflix', 'spotify', 'apple', 'google', 'youtube', 'tata sky'],
    type: 'expense'
  },
  {
    category: 'Health & Wellness',
    keywords: ['cult.fit', 'cult fit', 'apollo', 'pharmeasy', '1mg', 'pharmacy', 'hospital', 'doctor', 'clinic', 'dentist', 'meds', 'gym', 'hdfc ergo'],
    type: 'expense'
  },
  {
    category: 'Electronics & Work',
    keywords: ['croma', 'reliance digital', 'apple store', 'monitor', 'laptop', 'amazon', 'flipkart', 'figma', 'github', 'hardware'],
    type: 'expense'
  },
  {
    category: 'Personal & Leisure',
    keywords: ['pvr', 'inox', 'imax', 'movie', 'clothing', 'zara', 'h&m', 'shopping', 'salon', 'spa'],
    type: 'expense'
  },
  {
    category: 'Salary',
    keywords: ['salary', 'payroll', 'razorpay tech', 'wages', 'compensation', 'neft cr', 'salary credit'],
    type: 'income'
  },
  {
    category: 'Freelance',
    keywords: ['retainer', 'freelance', 'consulting', 'upwork', 'client payout', 'design sprint'],
    type: 'income'
  }
];

export function autoCategorize(text, impliedType = null) {
  const normalized = (text || '').toLowerCase();

  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        return {
          category: rule.category,
          type: impliedType || rule.type,
          confidence: 0.94,
        };
      }
    }
  }

  // Fallback defaults
  return {
    category: impliedType === 'income' ? 'Other Income' : 'Other Expenses',
    type: impliedType || 'expense',
    confidence: 0.60, // Low confidence flag for user review
  };
}

/**
 * Parses raw CSV content
 */
export function parseCSVStatement(content) {
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const headers = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
  const rows = [];

  const dateIdx = headers.findIndex(h => h.includes('date'));
  const descIdx = headers.findIndex(h => h.includes('desc') || h.includes('narration') || h.includes('particular') || h.includes('note') || h.includes('remark'));
  const amountIdx = headers.findIndex(h => h.includes('amount') || h.includes('debit') || h.includes('withdrawal'));
  const creditIdx = headers.findIndex(h => h.includes('credit') || h.includes('deposit'));
  const typeIdx = headers.findIndex(h => h.includes('type'));

  for (let i = 1; i < lines.length; i++) {
    // Basic CSV line splitter respecting quotes
    const cells = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.trim().replace(/^["']|["']$/g, ''));
    if (cells.length < 2) continue;

    const rawDate = dateIdx >= 0 ? cells[dateIdx] : new Date().toISOString().split('T')[0];
    const desc = descIdx >= 0 ? cells[descIdx] : `Transaction line ${i}`;

    let amount = 0;
    let type = 'expense';

    if (creditIdx >= 0 && cells[creditIdx] && Number(cells[creditIdx].replace(/[^0-9.-]/g, '')) > 0) {
      amount = Math.abs(Number(cells[creditIdx].replace(/[^0-9.-]/g, '')));
      type = 'income';
    } else if (amountIdx >= 0 && cells[amountIdx]) {
      const val = Number(cells[amountIdx].replace(/[^0-9.-]/g, ''));
      amount = Math.abs(val);
      if (typeIdx >= 0 && cells[typeIdx]) {
        type = cells[typeIdx].toLowerCase().includes('cr') || cells[typeIdx].toLowerCase().includes('in') ? 'income' : 'expense';
      } else {
        // Without an explicit type column, Indian bank debit columns list
        // outflows as positive numbers — default to expense.
        type = 'expense';
      }
    }

    if (amount <= 0) continue;

    // Standardize date to YYYY-MM-DD (Indian DD/MM/YYYY handled explicitly)
    const cleanDate = parseStatementDate(rawDate) || new Date().toISOString().split('T')[0];

    const { category, confidence } = autoCategorize(desc, type);

    rows.push({
      tempId: `parsed-${Date.now()}-${i}`,
      date: cleanDate,
      note: desc,
      amount,
      type,
      category,
      confidence,
      included: true,
    });
  }

  return rows;
}

/**
 * Text statement or receipt text extractor
 */
export function parseTextStatement(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const rows = [];

  // Match typical lines like "12/10/2026 UPI/Swiggy/42981 Rs 650.00" or "Oct 04 BESCOM ₹2450"
  const amountRegex = /(?:rs\.?|inr|₹)?\s*([0-9,]+(?:\.[0-9]{2})?)/i;
  const dateRegex = /(\d{4}-\d{2}-\d{2}|\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|[A-Za-z]{3}\s+\d{1,2})/i;

  let rowIdx = 0;
  for (const line of lines) {
    const amtMatch = line.match(amountRegex);
    if (!amtMatch) continue;

    const rawNum = amtMatch[1].replace(/,/g, '');
    const amount = parseFloat(rawNum);
    if (isNaN(amount) || amount <= 0 || amount > 10000000) continue;

    const dateMatch = line.match(dateRegex);
    const date = (dateMatch && parseStatementDate(dateMatch[1])) || new Date().toISOString().split('T')[0];

    // Is it likely income or expense?
    const isIncome = /(salary|credited|cr|received|refund)/i.test(line);
    const type = isIncome ? 'income' : 'expense';

    const { category, confidence } = autoCategorize(line, type);

    rowIdx++;
    rows.push({
      tempId: `text-${Date.now()}-${rowIdx}`,
      date,
      note: line.slice(0, 100),
      amount,
      type,
      category,
      confidence: confidence * 0.9, // slightly lower confidence for raw OCR/text
      included: true,
    });
  }

  return rows;
}
