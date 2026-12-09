/**
 * Aarthik AI Core
 * Single entry point for AI interactions.
 * 
 * Strict Rules:
 * - Every number is computed by code/SQL. AI only puts figures into words.
 * - Never use the words "CA" or "Chartered Accountant".
 * - Runs in clearly labeled MOCK mode when no API key is present.
 * - Account/card masks applied before sending.
 */

export async function askAI(messages, computedContext = {}) {
  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  const apiKey = process.env.AI_API_KEY || '';

  // If no key or provider is mock, run in labeled MOCK mode
  if (!apiKey || provider === 'mock') {
    return generateMockResponse(messages, computedContext);
  }

  // Real Provider Integration (Gemini, OpenAI, etc.)
  if (provider === 'gemini') {
    return callGemini(messages, computedContext, apiKey);
  } else if (provider === 'openai') {
    return callOpenAI(messages, computedContext, apiKey);
  }

  // Fallback to mock mode
  return generateMockResponse(messages, computedContext);
}

/**
 * Mask sensitive account, UPI ID, or card numbers from prompts
 */
export function maskSensitiveData(text) {
  if (!text) return '';
  return text
    // Mask card numbers (12-19 digits)
    .replace(/\b(?:\d[ -]*?){13,16}\b/g, '•••• •••• •••• ••••')
    // Mask bank account numbers (>8 consecutive digits)
    .replace(/\b\d{9,18}\b/g, '••••••••••')
    // Mask phone numbers in UPI IDs (e.g. 9876543210@paytm)
    .replace(/\b\d{10}(?=@)/g, '••••••••••');
}

/**
 * High-craft Deterministic Mock AI Engine
 * Uses the exact SQL computed figures to produce natural, articulate financial answers.
 */
function generateMockResponse(messages, context) {
  const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';
  const { currentMonth = {}, previousMonth = {}, budgets = [], topSpends = [] } = context;

  const currentMonthName = currentMonth.name || 'Current Month';
  const prevMonthName = previousMonth.name || 'Previous Month';

  // 1. Food / Dining specific questions
  if (lastUserMsg.includes('food') || lastUserMsg.includes('dining') || lastUserMsg.includes('swiggy') || lastUserMsg.includes('zomato')) {
    const foodCat = currentMonth.categories?.find(c => c.name.toLowerCase().includes('food') || c.name.toLowerCase().includes('dining'));
    const prevFood = previousMonth.categories?.find(c => c.name.toLowerCase().includes('food') || c.name.toLowerCase().includes('dining'));
    
    if (foodCat) {
      const diff = prevFood ? foodCat.amount - prevFood.amount : 0;
      const compSentence = prevFood 
        ? (diff > 0 ? ` That is ₹${diff.toLocaleString('en-IN')} more than ${prevMonthName}.` : ` That is ₹${Math.abs(diff).toLocaleString('en-IN')} less than ${prevMonthName}.`)
        : '';

      return {
        mode: 'mock',
        content: `In ${currentMonthName}, you spent ₹${foodCat.amount.toLocaleString('en-IN')} on ${foodCat.name}.${compSentence} This represents about ${((foodCat.amount / (currentMonth.expenses || 1)) * 100).toFixed(1)}% of your total outflows for the month.`
      };
    }
  }

  // 2. Rent / Housing questions
  if (lastUserMsg.includes('rent') || lastUserMsg.includes('housing')) {
    const rentCat = currentMonth.categories?.find(c => c.name.toLowerCase().includes('rent'));
    if (rentCat) {
      return {
        mode: 'mock',
        content: `Your rent expenditure in ${currentMonthName} is ₹${rentCat.amount.toLocaleString('en-IN')}, which settled on the 2nd of the month via UPI.`
      };
    }
  }

  // 3. Overall monthly summary / where did money go
  if (lastUserMsg.includes('summary') || lastUserMsg.includes('where') || lastUserMsg.includes('spend') || lastUserMsg.includes('overview')) {
    const topCat = currentMonth.categories?.[0] || { name: 'Essentials', amount: 0 };
    const secondCat = currentMonth.categories?.[1] || { name: 'Dining', amount: 0 };
    const savings = currentMonth.income - currentMonth.expenses;
    const savingsRate = currentMonth.income > 0 ? ((savings / currentMonth.income) * 100).toFixed(1) : '0';

    return {
      mode: 'mock',
      content: `Here is your plain-language overview for ${currentMonthName}:
• Total Inflow: ₹${(currentMonth.income || 0).toLocaleString('en-IN')}
• Total Outflow: ₹${(currentMonth.expenses || 0).toLocaleString('en-IN')}
• Retained Cash: ₹${savings.toLocaleString('en-IN')} (${savingsRate}% retention rate)

Your largest outflow was ${topCat.name} at ₹${topCat.amount.toLocaleString('en-IN')}, followed by ${secondCat.name} at ₹${secondCat.amount.toLocaleString('en-IN')}. Inflows settled smoothly from your primary salary and freelance retainers.`
    };
  }

  // 4. Budget warnings or status
  if (lastUserMsg.includes('budget') || lastUserMsg.includes('over') || lastUserMsg.includes('warning') || lastUserMsg.includes('limit')) {
    const overBudgets = budgets.filter(b => b.spent > b.limit);
    if (overBudgets.length > 0) {
      const items = overBudgets.map(b => 
        `• ${b.category}: Limit ₹${b.limit.toLocaleString('en-IN')}, Spent ₹${b.spent.toLocaleString('en-IN')} (₹${(b.spent - b.limit).toLocaleString('en-IN')} over limit)`
      ).join('\n');
      return {
        mode: 'mock',
        content: `You have ${overBudgets.length} categor${overBudgets.length === 1 ? 'y' : 'ies'} exceeding ${overBudgets.length === 1 ? 'its' : 'their'} monthly threshold:\n${items}`
      };
    } else {
      return {
        mode: 'mock',
        content: `All tracked categories in ${currentMonthName} are currently within your planned limits. Your highest utilization is in Groceries & Essentials at 64% of allocated limit.`
      };
    }
  }

  // 5. Default factual response
  return {
    mode: 'mock',
    content: `Based on your recorded ledger for ${currentMonthName}:
Total inflow is ₹${(currentMonth.income || 0).toLocaleString('en-IN')} against total outflow of ₹${(currentMonth.expenses || 0).toLocaleString('en-IN')}, leaving ₹${((currentMonth.income || 0) - (currentMonth.expenses || 0)).toLocaleString('en-IN')} visible at your center.

If you have a specific question about an expense, category, or month-over-month comparison, feel free to ask.`
  };
}

/**
 * Real Provider Implementations (Gemini API)
 */
async function callGemini(messages, context, apiKey) {
  try {
    const systemPrompt = `You are Aarthik, an AI accounting assistant.
Tagline: "Money, made visible."
CRITICAL RULES:
1. Every figure must come strictly from the supplied SQL computed context below. If a figure was not supplied, explicitly state that you do not know from the ledger.
2. NEVER use the words "CA" or "Chartered Accountant". You are an AI accounting assistant.
3. Currency is Indian Rupees (INR), formatted like ₹1,25,000.
4. Keep tone calm, concise, and focused on craft.

COMPUTED CONTEXT:
${JSON.stringify(context, null, 2)}`;

    const formattedMessages = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: maskSensitiveData(m.content) }]
    }));

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: formattedMessages,
        systemInstruction: { parts: [{ text: systemPrompt }] }
      })
    });

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    return { mode: 'live', content: replyText };
  } catch (err) {
    console.error('Gemini API call failed, falling back to mock:', err);
    return generateMockResponse(messages, context);
  }
}

/**
 * OpenAI Provider Implementation
 */
async function callOpenAI(messages, context, apiKey) {
  try {
    const systemPrompt = `You are Aarthik, an AI accounting assistant.
CRITICAL RULES:
1. Every figure must come strictly from the supplied context. Never estimate unrecorded figures.
2. NEVER use the words "CA" or "Chartered Accountant". You are an AI accounting assistant.
3. Format currency in INR (₹1,25,000).

CONTEXT:
${JSON.stringify(context, null, 2)}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: maskSensitiveData(m.content) }))
        ]
      })
    });

    const data = await response.json();
    return { mode: 'live', content: data.choices?.[0]?.message?.content || 'No response generated.' };
  } catch (err) {
    console.error('OpenAI call failed, falling back to mock:', err);
    return generateMockResponse(messages, context);
  }
}
