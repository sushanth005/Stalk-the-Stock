import Groq from 'groq-sdk';
import { config } from '../config/index.js';

let groqClient = null;

function getClient() {
  if (!groqClient) {
    if (!config.groqApiKey) {
      throw new Error('GROQ_API_KEY is not set in environment variables');
    }
    groqClient = new Groq({ apiKey: config.groqApiKey });
  }
  return groqClient;
}

const SYSTEM_PROMPT = `You are a friendly Indian stock market analyst speaking to a beginner. 
Use ONLY the JSON data and sector ranges given to you. 
Explain P/E and ROCE in one simple sentence each. 
State whether the valuation looks reasonable versus the sector. 
End with one clear takeaway. 
Maximum 160 words. Simple language, no invented numbers.`;

/**
 * Generate a plain-language explanation for a stock
 * @param {object} stockData - Combined stock quote + profile data
 * @param {object} financials - Financial ratios
 * @param {Array} sectorBenchmarks - Sector benchmark ranges
 * @returns {Promise<string>} Explanation text
 */
export async function explainStock(stockData, financials, sectorBenchmarks) {
  const client = getClient();

  const userContent = `Stock Data:
${JSON.stringify({
    symbol: stockData.symbol,
    name: stockData.name,
    sector: stockData.sector,
    price: stockData.price,
    pe: financials?.trailing_pe ?? stockData?.trailing_pe ?? null,
    forward_pe: financials?.forward_pe ?? stockData?.forward_pe ?? null,
    roce: financials?.roce ?? stockData?.roce ?? null,
    roe: financials?.roe ?? stockData?.roe ?? null,
    debt_equity: financials?.debt_equity ?? stockData?.debt_equity ?? null,
    ebitda_margin: financials?.ebitda_margin ?? stockData?.ebitda_margin ?? null,
    npm: financials?.npm ?? stockData?.npm ?? null,
    dividend_yield: financials?.dividend_yield ?? stockData?.dividend_yield ?? null,
  }, null, 2)}

Sector Benchmarks for "${stockData.sector || 'Unknown Sector'}":
${JSON.stringify(sectorBenchmarks || [], null, 2)}`;

  try {
    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 350,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
    });

    return response.choices[0]?.message?.content?.trim() || 'Unable to generate explanation.';
  } catch (err) {
    console.error('[GroqService] Error:', err.message);
    if (err.message?.includes('API key')) {
      return 'AI explanation unavailable: Invalid API key. Please check your GROQ_API_KEY environment variable.';
    }
    if (err.message?.includes('rate limit')) {
      return 'AI explanation temporarily unavailable due to rate limits. Please try again in a moment.';
    }
    return `AI explanation unavailable: ${err.message}`;
  }
}

/**
 * Generate a comparison summary for multiple stocks
 */
export async function compareStocksExplanation(stocks, sectorBenchmarks) {
  const client = getClient();

  const stockSummaries = stocks.map((s) => ({
    symbol: s.symbol,
    name: s.name,
    sector: s.sector,
    pe: s.trailing_pe,
    roce: s.roce,
    roe: s.roe,
    debt_equity: s.debt_equity,
    ebitda_margin: s.ebitda_margin,
  }));

  const userContent = `Compare these stocks for a beginner investor:
${JSON.stringify(stockSummaries, null, 2)}

Sector benchmarks available:
${JSON.stringify(sectorBenchmarks || [], null, 2)}

In 180 words or less: which stock looks more attractive and why? Focus on P/E and ROCE. Be balanced and fair.`;

  try {
    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 400,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
    });

    return response.choices[0]?.message?.content?.trim() || 'Unable to generate comparison.';
  } catch (err) {
    console.error('[GroqService] compareStocksExplanation error:', err.message);
    return `Comparison unavailable: ${err.message}`;
  }
}

/**
 * Generate a chat response for the AI assistant chatbot
 */
export async function getChatResponse(message, history = []) {
  const client = getClient();
  
  const systemPrompt = `You are a helpful, professional, and friendly AI financial assistant for "Stalk the Stock", an Indian stock market analysis platform. 
Your goal is to answer the user's questions about the Indian stock market (NSE/BSE), stocks, personal finance, investing strategies, and technical concepts (like PE ratio, ROCE, debt/equity, etc.).
Keep your explanations simple, educational, and easy to understand for beginners.
Avoid giving direct, regulated financial advice or stock tips (e.g. don't say "Buy TCS now"). Instead, provide balanced analysis and factors to consider.
Response format: Markdown formatting. Use lists and bold text where helpful. Keep response concise (under 250 words).`;

  const messages = [
    { role: 'system', content: systemPrompt }
  ];
  
  // Add history (limit to last 10 messages for context)
  const relevantHistory = history.slice(-10);
  for (const msg of relevantHistory) {
    messages.push({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    });
  }
  
  // Add current message
  messages.push({ role: 'user', content: message });
  
  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.7,
    max_tokens: 500,
    messages
  });
  
  return response.choices[0]?.message?.content?.trim() || 'I am sorry, I am unable to answer that right now.';
}

export async function explainGlossaryTerm(term) {
  const client = getClient();
  const prompt = `You are a professional financial educator. Explain the financial term "${term}".
Provide a JSON response containing precisely the following keys:
{
  "term": "${term}",
  "short_explanation": "A very brief, plain-English 1-2 sentence explanation of the term for an absolute beginner.",
  "full_explanation": "A deeper dive detailed explanation (2-3 paragraphs) including how it is calculated (if applicable), why it is important, and how investors use it.",
  "example": "A concrete numerical or conceptual example demonstrating the term in action."
}
Return ONLY valid raw JSON. Do not include markdown code block syntax or extra text.`;

  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'user', content: prompt }
    ]
  });

  const content = response.choices[0]?.message?.content?.trim();
  return JSON.parse(content);
}
