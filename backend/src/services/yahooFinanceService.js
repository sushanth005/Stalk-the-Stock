import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
import { cacheService, PRICE_TTL, FUNDAMENTALS_TTL } from './cacheService.js';
import axios from 'axios';

// Custom error classes for fine-grained error response handling
export class RateLimitError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RateLimitError';
    this.statusCode = 429;
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

export class ServiceUnavailableError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ServiceUnavailableError';
    this.statusCode = 503;
  }
}

/**
 * Executes a function with a retry mechanism and exponential backoff
 */
async function requestWithRetry(fn, retries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const isRate =
        err.statusCode === 429 ||
        err.status === 429 ||
        err.response?.status === 429 ||
        /Too Many Requests/i.test(err.message) ||
        /not valid JSON/i.test(err.message) ||
        /Unexpected token/i.test(err.message);

      const isNotFound =
        err.statusCode === 404 ||
        err.status === 404 ||
        err.response?.status === 404 ||
        /Not Found/i.test(err.message) ||
        /not found/i.test(err.message) ||
        /invalid symbol/i.test(err.message);

      if (isNotFound) {
        throw new NotFoundError(err.message || 'Resource not found');
      }

      if (isRate && attempt < retries) {
        const backoff = delayMs * Math.pow(2, attempt - 1);
        console.warn(`[StockDataService] Rate limit hit. Retrying in ${backoff}ms (attempt ${attempt}/${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, backoff));
        continue;
      }

      if (attempt < retries) {
        const backoff = delayMs * Math.pow(2, attempt - 1);
        console.warn(`[StockDataService] Transient error: ${err.message}. Retrying in ${backoff}ms (attempt ${attempt}/${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, backoff));
        continue;
      }

      if (isRate) {
        throw new RateLimitError('Rate limit exceeded. Please try again later.');
      }
      throw new ServiceUnavailableError(err.message || 'Service is temporarily unavailable.');
    }
  }
}

const YahooProvider = {
  name: 'yahoo',

  async getQuote(symbol) {
    try {
      const quote = await yahooFinance.quote(symbol, {}, { validateResult: false });
      if (!quote) throw new NotFoundError(`Stock "${symbol}" not found.`);
      return {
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
    } catch (err) {
      if (err instanceof NotFoundError) throw err;

      const msg = err.message || '';
      if (msg.includes('Too Many Requests') || msg.includes('429') || msg.includes('not valid JSON') || msg.includes('Unexpected token')) {
        throw new RateLimitError(`Yahoo Finance rate limit hit during getQuote for ${symbol}`);
      }
      if (msg.includes('Not Found') || msg.includes('404') || msg.includes('invalid symbol') || msg.includes('not found')) {
        throw new NotFoundError(`Stock "${symbol}" not found.`);
      }
      throw new ServiceUnavailableError(`Yahoo Finance service error: ${msg}`);
    }
  },

  async getProfile(symbol) {
    try {
      const result = await yahooFinance.quoteSummary(symbol, {
        modules: ['summaryProfile', 'assetProfile'],
      }, { validateResult: false });

      const profile = result?.summaryProfile || result?.assetProfile || {};
      return {
        symbol,
        sector: profile.sector || null,
        industry: profile.industry || null,
        description: profile.longBusinessSummary || null,
        website: profile.website || null,
        employees: profile.fullTimeEmployees || null,
        country: profile.country || null,
        city: profile.city || null,
      };
    } catch (err) {
      const msg = err.message || '';
      if (msg.includes('Too Many Requests') || msg.includes('429') || msg.includes('not valid JSON') || msg.includes('Unexpected token')) {
        throw new RateLimitError(`Yahoo Finance rate limit hit during getProfile for ${symbol}`);
      }
      if (msg.includes('Not Found') || msg.includes('404') || msg.includes('invalid symbol') || msg.includes('not found')) {
        throw new NotFoundError(`Stock "${symbol}" not found.`);
      }
      throw new ServiceUnavailableError(`Yahoo Finance service error: ${msg}`);
    }
  },

  async getSummary(symbol) {
    try {
      const result = await yahooFinance.quoteSummary(symbol, {
        modules: ['summaryDetail', 'financialData', 'defaultKeyStatistics'],
      }, { validateResult: false });

      const sd = result?.summaryDetail || {};
      const fd = result?.financialData || {};
      const ks = result?.defaultKeyStatistics || {};

      const data = {
        pe: sd.trailingPE ?? (ks.trailingEps ? null : null),
        trailing_pe: sd.trailingPE ?? null,
        forward_pe: sd.forwardPE ?? null,
        price_to_book: ks.priceToBook ?? null,
        roe: fd.returnOnEquity != null ? fd.returnOnEquity * 100 : null,
        roce: null,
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

      if (data.roe != null && data.debt_equity != null) {
        data.roce = parseFloat((data.roe * (1 + data.debt_equity / 100)).toFixed(2));
      }

      return data;
    } catch (err) {
      const msg = err.message || '';
      if (msg.includes('Too Many Requests') || msg.includes('429') || msg.includes('not valid JSON') || msg.includes('Unexpected token')) {
        throw new RateLimitError(`Yahoo Finance rate limit hit during getSummary for ${symbol}`);
      }
      if (msg.includes('Not Found') || msg.includes('404') || msg.includes('invalid symbol') || msg.includes('not found')) {
        throw new NotFoundError(`Stock "${symbol}" not found.`);
      }
      throw new ServiceUnavailableError(`Yahoo Finance service error: ${msg}`);
    }
  },

  async searchStocks(query) {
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
      const msg = err.message || '';
      if (msg.includes('Too Many Requests') || msg.includes('429')) {
        throw new RateLimitError(`Yahoo Finance rate limit hit during search for "${query}"`);
      }
      throw new ServiceUnavailableError(`Yahoo Finance search error: ${msg}`);
    }
  }
};

const FinnhubProvider = {
  name: 'finnhub',

  async getQuote(symbol) {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) throw new ServiceUnavailableError('Finnhub API key not configured');

    try {
      const res = await axios.get('https://finnhub.io/api/v1/quote', {
        params: { symbol: symbol.toUpperCase(), token: apiKey },
        timeout: 10000
      });
      const data = res.data;
      if (!data || data.c === 0) {
        throw new NotFoundError(`Stock "${symbol}" not found on Finnhub.`);
      }
      return {
        symbol: symbol.toUpperCase(),
        name: symbol.toUpperCase(),
        price: data.c ?? null,
        change_pct: data.dp ?? null,
        change_abs: data.d ?? null,
        volume: null,
        week52_high: data.h ?? null,
        week52_low: data.l ?? null,
        market_cap: null,
        exchange: null,
        currency: symbol.endsWith('.NS') || symbol.endsWith('.BO') ? 'INR' : 'USD',
      };
    } catch (err) {
      if (err instanceof NotFoundError) throw err;
      const status = err.response?.status;
      if (status === 429) {
        throw new RateLimitError(`Finnhub rate limit hit during getQuote for ${symbol}`);
      }
      if (status === 404) {
        throw new NotFoundError(`Stock "${symbol}" not found on Finnhub.`);
      }
      throw new ServiceUnavailableError(`Finnhub service error during getQuote: ${err.message}`);
    }
  },

  async getProfile(symbol) {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) throw new ServiceUnavailableError('Finnhub API key not configured');

    try {
      const res = await axios.get('https://finnhub.io/api/v1/stock/profile2', {
        params: { symbol: symbol.toUpperCase(), token: apiKey },
        timeout: 10000
      });
      const data = res.data || {};
      return {
        symbol: symbol.toUpperCase(),
        sector: data.finnhubIndustry || null,
        industry: data.finnhubIndustry || null,
        description: data.name ? `${data.name} is a company listed on the exchange.` : null,
        website: data.weburl || null,
        employees: null,
        country: data.country || null,
        city: null,
      };
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) {
        throw new RateLimitError(`Finnhub rate limit hit during getProfile for ${symbol}`);
      }
      if (status === 404) {
        throw new NotFoundError(`Stock "${symbol}" not found on Finnhub.`);
      }
      throw new ServiceUnavailableError(`Finnhub service error during getProfile: ${err.message}`);
    }
  },

  async getSummary(symbol) {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) throw new ServiceUnavailableError('Finnhub API key not configured');

    try {
      const res = await axios.get('https://finnhub.io/api/v1/stock/metric', {
        params: { symbol: symbol.toUpperCase(), metric: 'all', token: apiKey },
        timeout: 10000
      });
      const data = res.data?.metric || {};

      const summary = {
        pe: data['peNormalizedAnnual'] ?? null,
        trailing_pe: data['peTTM'] ?? null,
        forward_pe: null,
        price_to_book: data['pbAnnual'] ?? null,
        roe: data['roeTTM'] ?? null,
        roce: null,
        debt_equity: data['totalDebtToEquityQuarterly'] ?? null,
        ebitda_margin: null,
        npm: data['netProfitMarginAnnual'] ?? null,
        gross_margin: null,
        revenue_growth: data['revenueGrowth3Y'] ?? null,
        earnings_growth: data['epsGrowth3Y'] ?? null,
        book_value: null,
        dividend_yield: data['dividendYieldIndicatedAnnual'] ?? null,
        eps: data['epsNormalizedAnnual'] ?? null,
        beta: data['beta'] ?? null,
        shares_outstanding: null,
        current_ratio: data['currentRatioQuarterly'] ?? null,
        quick_ratio: data['quickRatioQuarterly'] ?? null,
        revenue: null,
        ebitda: null,
        net_income: null,
        free_cashflow: null,
        total_cash: null,
        total_debt: null,
      };

      if (summary.roe != null && summary.debt_equity != null) {
        summary.roce = parseFloat((summary.roe * (1 + summary.debt_equity / 100)).toFixed(2));
      }

      return summary;
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) {
        throw new RateLimitError(`Finnhub rate limit hit during getSummary for ${symbol}`);
      }
      if (status === 404) {
        throw new NotFoundError(`Stock "${symbol}" not found on Finnhub.`);
      }
      throw new ServiceUnavailableError(`Finnhub service error during getSummary: ${err.message}`);
    }
  },

  async searchStocks(query) {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return [];

    try {
      const res = await axios.get('https://finnhub.io/api/v1/search', {
        params: { q: query, token: apiKey },
        timeout: 10000
      });
      const list = res.data?.result || [];
      return list.map((item) => ({
        symbol: item.symbol,
        name: item.description || item.symbol,
        exchange: item.type || '',
        type: 'EQUITY',
        sector: null,
      }));
    } catch (err) {
      console.error('[Finnhub] search error:', err.message);
      return [];
    }
  }
};

function getActiveProvider() {
  const providerEnv = process.env.STOCK_DATA_PROVIDER;
  if (providerEnv === 'finnhub') {
    return FinnhubProvider;
  }
  return YahooProvider;
}

/**
 * Executes a provider function, falling back from Yahoo to Finnhub if Yahoo fails
 * and a Finnhub API Key is configured.
 */
async function executeWithFallback(methodName, ...args) {
  const primaryProvider = getActiveProvider();

  try {
    return await requestWithRetry(() => primaryProvider[methodName](...args));
  } catch (err) {
    // If rate limit/unavailable and fallback is possible
    const canFallback =
      primaryProvider.name === 'yahoo' &&
      process.env.FINNHUB_API_KEY &&
      !(err instanceof NotFoundError);

    if (canFallback) {
      console.warn(`[StockDataService] Yahoo Finance failed. Falling back to Finnhub for ${methodName}...`);
      try {
        return await requestWithRetry(() => FinnhubProvider[methodName](...args));
      } catch (fallbackErr) {
        console.error(`[StockDataService] Fallback provider Finnhub also failed:`, fallbackErr.message);
        throw fallbackErr;
      }
    }
    throw err;
  }
}

// In-flight active requests mapping for deduplication/collapsing
const activeRequests = new Map();

async function deduplicate(key, fetchFn) {
  if (activeRequests.has(key)) {
    return activeRequests.get(key);
  }
  const promise = fetchFn().finally(() => {
    activeRequests.delete(key);
  });
  activeRequests.set(key, promise);
  return promise;
}

export async function getQuote(symbol) {
  const cacheKey = `quote:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  return deduplicate(cacheKey, async () => {
    const secondCheck = cacheService.get(cacheKey);
    if (secondCheck) return secondCheck;

    const data = await executeWithFallback('getQuote', symbol);
    if (data) {
      cacheService.set(cacheKey, data, PRICE_TTL);
    }
    return data;
  });
}

export async function getProfile(symbol) {
  const cacheKey = `profile:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  return deduplicate(cacheKey, async () => {
    const secondCheck = cacheService.get(cacheKey);
    if (secondCheck) return secondCheck;

    const data = await executeWithFallback('getProfile', symbol);
    if (data) {
      cacheService.set(cacheKey, data, FUNDAMENTALS_TTL);
    }
    return data;
  });
}

export async function getSummary(symbol) {
  const cacheKey = `summary:${symbol}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  return deduplicate(cacheKey, async () => {
    const secondCheck = cacheService.get(cacheKey);
    if (secondCheck) return secondCheck;

    const data = await executeWithFallback('getSummary', symbol);
    if (data) {
      cacheService.set(cacheKey, data, FUNDAMENTALS_TTL);
    }
    return data;
  });
}

export async function searchStocks(query) {
  const cacheKey = `search:${query}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  return deduplicate(cacheKey, async () => {
    const secondCheck = cacheService.get(cacheKey);
    if (secondCheck) return secondCheck;

    const data = await executeWithFallback('searchStocks', query);
    if (data) {
      cacheService.set(cacheKey, data, FUNDAMENTALS_TTL);
    }
    return data;
  });
}

export async function getFullStock(symbol) {
  const quote = await getQuote(symbol);
  if (!quote) return null;
  const profile = await getProfile(symbol);
  const summary = await getSummary(symbol);

  return {
    ...quote,
    ...profile,
    ...summary,
    symbol: symbol.toUpperCase(),
  };
}
