import { z } from 'zod';
import { getQuote, getProfile, getSummary } from '../services/yahooFinanceService.js';
import { compareToSector } from '../services/sectorService.js';
import { success, error } from '../utils/response.js';

const symbolSchema = z.string().min(1).max(20).regex(/^[A-Z0-9.^-]+$/i);
const symbolsQuerySchema = z.string().min(1);

export async function getStock(req, res) {
  try {
    const rawSymbol = req.params.symbol?.toUpperCase();
    const parsed = symbolSchema.safeParse(rawSymbol);
    if (!parsed.success) return error(res, 'Invalid symbol format', 400);

    const symbol = parsed.data;

    const [quote, profile, summary] = await Promise.all([
      getQuote(symbol),
      getProfile(symbol),
      getSummary(symbol),
    ]);

    if (!quote) {
      return error(res, `Stock "${symbol}" not found. Try adding .NS for NSE or .BO for BSE (e.g., TCS.NS)`, 404);
    }

    const stockData = {
      symbol,
      name: quote.name,
      price: quote.price,
      change_pct: quote.change_pct,
      change_abs: quote.change_abs,
      volume: quote.volume,
      week52_high: quote.week52_high,
      week52_low: quote.week52_low,
      market_cap: quote.market_cap,
      exchange: quote.exchange,
      currency: quote.currency,
      sector: profile?.sector || null,
      industry: profile?.industry || null,
      description: profile?.description || null,
      website: profile?.website || null,
      country: profile?.country || null,
    };

    // Merge financials flat into stockData for easy access
    const financials = summary || {};
    const mergedData = { ...stockData, ...financials };

    let sectorComparison = [];
    if (stockData.sector && summary) {
      sectorComparison = compareToSector(symbol, {
        pe: summary.trailing_pe,
        roce: summary.roce,
        roe: summary.roe,
        debt_equity: summary.debt_equity,
        ebitda_margin: summary.ebitda_margin,
        nim: summary.nim,
        npa: summary.npa,
      }, stockData.sector);
    }

    return success(res, {
      ...mergedData,
      financials,
      sector_comparison: sectorComparison,
    });
  } catch (err) {
    console.error('[StockController] getStock error:', err);
    return error(res, err.message || 'Failed to fetch stock data');
  }
}

export async function compareStocks(req, res) {
  try {
    const symbolsRaw = req.query.symbols;
    if (!symbolsRaw) return error(res, 'No symbols provided. Use ?symbols=TCS.NS,INFY.NS', 400);

    const symbolsList = String(symbolsRaw)
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 4);

    if (symbolsList.length < 2) {
      return error(res, 'Provide at least 2 symbols to compare', 400);
    }

    const results = await Promise.all(
      symbolsList.map(async (sym) => {
        try {
          const [quote, profile, summary] = await Promise.all([
            getQuote(sym),
            getProfile(sym),
            getSummary(sym),
          ]);
          if (!quote) return { symbol: sym, error: 'Not found' };

          const sectorComparison = profile?.sector && summary
            ? compareToSector(sym, summary, profile.sector)
            : [];

          return {
            symbol: sym,
            name: quote.name,
            price: quote.price,
            change_pct: quote.change_pct,
            market_cap: quote.market_cap,
            exchange: quote.exchange,
            sector: profile?.sector || null,
            industry: profile?.industry || null,
            ...(summary || {}),
            sector_comparison: sectorComparison,
          };
        } catch {
          return { symbol: sym, error: 'Failed to fetch' };
        }
      })
    );

    return success(res, results);
  } catch (err) {
    console.error('[StockController] compareStocks error:', err);
    return error(res, 'Failed to compare stocks');
  }
}

export function getHealth(req, res) {
  return success(res, {
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
}
