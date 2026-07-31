import yahooFinance from 'yahoo-finance2';
import { cacheService, PRICE_TTL, FUNDAMENTALS_TTL } from './cacheService.js';

/**
 * Fetch real-time quote data for a symbol
 */
export async function getQuote(symbol) {
  const cacheKey = `quote:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const quote = await yahooFinance.quote(symbol, {}, { validateResult: false });
    if (!quote) return null;

    const data = {
      symbol: quote.symbol || symbol,
      name: quote.longName || quote.shortName || symbol,
      price: quote.regularMarketPrice ?? null,
      change_pct: quote.regularMarketChangePercent ?? null,
      change_abs: quote.regularMarketChange ?? null,
      volume: quote.regularMarketVolume ?? null,
      week52_high: quote.fiftyTwoWeekHigh ?? null,
      week52_low: quote.fiftyTwoWeekLow ?? null,
      market_cap: quote.marketCap ?? null,
      exchange: quote.fullExchangeName || quote.exchange || null,
      currency: quote.currency || 'INR',
    };

    cacheService.set(cacheKey, data, PRICE_TTL);
    return data;
  } catch (err) {
    console.error(`[YahooFinance] getQuote error for ${symbol}:`, err.message);
    return null;
  }
}

/**
 * Fetch company profile / summary profile
 */
export async function getProfile(symbol) {
  const cacheKey = `profile:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const result = await yahooFinance.quoteSummary(symbol, {
      modules: ['summaryProfile', 'assetProfile'],
    }, { validateResult: false });

    const profile = result?.summaryProfile || result?.assetProfile || {};

    const data = {
      symbol,
      sector: profile.sector || null,
      industry: profile.industry || null,
      description: profile.longBusinessSummary || null,
      website: profile.website || null,
      employees: profile.fullTimeEmployees || null,
      country: profile.country || null,
      city: profile.city || null,
    };

    cacheService.set(cacheKey, data, FUNDAMENTALS_TTL);
    return data;
  } catch (err) {
    console.error(`[YahooFinance] getProfile error for ${symbol}:`, err.message);
    return null;
  }
}

/**
 * Fetch fundamental / financial summary data
 */
export async function getSummary(symbol) {
  const cacheKey = `summary:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const result = await yahooFinance.quoteSummary(symbol, {
      modules: ['summaryDetail', 'financialData', 'defaultKeyStatistics', 'incomeStatementHistory'],
    }, { validateResult: false });

    const sd = result?.summaryDetail || {};
    const fd = result?.financialData || {};
    const ks = result?.defaultKeyStatistics || {};

    const data = {
      pe: sd.trailingPE ?? ks.trailingEps ? null : null,
      trailing_pe: sd.trailingPE ?? null,
      forward_pe: sd.forwardPE ?? null,
      price_to_book: ks.priceToBook ?? null,
      roe: fd.returnOnEquity != null ? fd.returnOnEquity * 100 : null,
      roce: null, // not directly from Yahoo; calculated or approximated
      debt_equity: fd.debtToEquity ?? null,
      ebitda_margin: fd.ebitdaMargins != null ? fd.ebitdaMargins * 100 : null,
      npm: fd.profitMargins != null ? fd.profitMargins * 100 : null,
      gross_margin: fd.grossMargins != null ? fd.grossMargins * 100 : null,
      revenue_growth: fd.revenueGrowth != null ? fd.revenueGrowth * 100 : null,
      earnings_growth: fd.earningsGrowth != null ? fd.earningsGrowth * 100 : null,
      book_value: ks.bookValue ?? null,
      dividend_yield: sd.dividendYield != null ? sd.dividendYield * 100 : null,
      eps: ks.trailingEps ?? null,
      beta: sd.beta ?? null,
      shares_outstanding: ks.sharesOutstanding ?? null,
      current_ratio: fd.currentRatio ?? null,
      quick_ratio: fd.quickRatio ?? null,
      revenue: fd.totalRevenue ?? null,
      ebitda: fd.ebitda ?? null,
      net_income: fd.netIncomeToCommon ?? null,
      free_cashflow: fd.freeCashflow ?? null,
      total_cash: fd.totalCash ?? null,
      total_debt: fd.totalDebt ?? null,
    };

    // Approximate ROCE: EBIT / Capital Employed
    // We don't have direct EBIT from yahoo, use ebitda_margin as proxy
    // ROCE ~ ROE * (1 + D/E) — rough approximation
    if (data.roe != null && data.debt_equity != null) {
      data.roce = parseFloat((data.roe * (1 + data.debt_equity / 100)).toFixed(2));
    }

    cacheService.set(cacheKey, data, FUNDAMENTALS_TTL);
    return data;
  } catch (err) {
    console.error(`[YahooFinance] getSummary error for ${symbol}:`, err.message);
    return null;
  }
}

/**
 * Search for stocks by query string
 */
export async function searchStocks(query) {
  try {
    const results = await yahooFinance.search(query, {
      newsCount: 0,
      quotesCount: 8,
    }, { validateResult: false });

    const quotes = results?.quotes || [];
    return quotes
      .filter((q) => q.quoteType === 'EQUITY' || q.quoteType === 'ETF')
      .map((q) => ({
        symbol: q.symbol,
        name: q.longname || q.shortname || q.symbol,
        exchange: q.exchDisp || q.exchange || '',
        type: q.quoteType || 'EQUITY',
        sector: q.sector || null,
      }));
  } catch (err) {
    console.error(`[YahooFinance] search error for "${query}":`, err.message);
    return [];
  }
}

/**
 * Get full stock data (quote + profile + summary merged)
 */
export async function getFullStock(symbol) {
  const [quote, profile, summary] = await Promise.all([
    getQuote(symbol),
    getProfile(symbol),
    getSummary(symbol),
  ]);

  if (!quote) return null;

  return {
    ...quote,
    ...profile,
    ...summary,
    symbol: symbol.toUpperCase(),
  };
}
