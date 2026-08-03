import { z } from 'zod';
import { getQuote, getProfile, getSummary } from '../services/yahooFinanceService.js';
import { compareToSector, getSectorBenchmarks } from '../services/sectorService.js';
import { success, error } from '../utils/response.js';
import { getChatResponse, compareStocksExplanation } from '../services/groqService.js';
import axios from 'axios';

const symbolSchema = z.string().min(1).max(20).regex(/^[A-Z0-9.^-]+$/i);
const symbolsQuerySchema = z.string().min(1);

export async function getStock(req, res) {
  try {
    const rawSymbol = req.params.symbol?.toUpperCase();
    const parsed = symbolSchema.safeParse(rawSymbol);
    if (!parsed.success) return error(res, 'Invalid symbol format', 400);

    const symbol = parsed.data;

    const quote = await getQuote(symbol);
    if (!quote) {
      return error(res, `Stock "${symbol}" not found. Try adding .NS for NSE or .BO for BSE (e.g., TCS.NS)`, 404);
    }

    const profile = await getProfile(symbol);
    const summary = await getSummary(symbol);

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
    const status = err.statusCode || 500;
    return error(res, err.message || 'Failed to fetch stock data', status);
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

    const results = [];
    for (const sym of symbolsList) {
      try {
        const quote = await getQuote(sym);
        if (!quote) {
          results.push({ symbol: sym, error: 'Not found' });
          continue;
        }

        const profile = await getProfile(sym);
        const summary = await getSummary(sym);

        const sectorComparison = profile?.sector && summary
          ? compareToSector(sym, summary, profile.sector)
          : [];

        results.push({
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
        });
      } catch (err) {
        console.error(`[StockController] compareStocks error for ${sym}:`, err);
        results.push({ symbol: sym, error: err.message || 'Failed to fetch' });
      }
    }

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

function extractTagContent(xml, tagName) {
  const regex = new RegExp(`<${tagName}>([\\s\\S]*?)</${tagName}>`);
  const match = xml.match(regex);
  if (!match) return '';
  let content = match[1].trim();
  return content.replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
}

async function fetchLiveMarketNews() {
  try {
    const res = await axios.get('https://www.livemint.com/rss/markets', {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    const xml = res.data;
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    
    while ((match = itemRegex.exec(xml)) !== null && items.length < 6) {
      const itemContent = match[1];
      
      const title = extractTagContent(itemContent, 'title');
      const link = extractTagContent(itemContent, 'link');
      const pubDateStr = extractTagContent(itemContent, 'pubDate');
      const source = extractTagContent(itemContent, 'source') || 'Livemint';
      
      if (title) {
        let timeAgo = 'Recent';
        try {
          const date = new Date(pubDateStr);
          const diffMs = Date.now() - date.getTime();
          const diffMin = Math.floor(diffMs / 60000);
          if (diffMin < 60) {
            timeAgo = `${diffMin}m ago`;
          } else {
            const diffHr = Math.floor(diffMin / 60);
            timeAgo = `${diffHr}h ago`;
          }
        } catch {
          timeAgo = 'Recently';
        }
        
        items.push({
          id: items.length + 1,
          title: title,
          link: link || '#',
          source: source,
          time: timeAgo,
          sentiment: title.match(/gain|jump|rise|up|profit|buy|bull/i) ? 'positive' :
                     title.match(/drop|fall|down|loss|sell|bear/i) ? 'negative' : 'neutral'
        });
      }
    }
    
    if (items.length > 0) return items;
  } catch (err) {
    console.error('[MarketData] Livemint RSS error:', err.message);
  }
  
  return [
    { id: 1, title: 'RBI maintains status quo on repo rate, signals prolonged pause', source: 'Livemint', time: '2h ago', sentiment: 'neutral' },
    { id: 2, title: 'IT sector Q3 earnings beat expectations led by large deal wins', source: 'Livemint', time: '4h ago', sentiment: 'positive' },
    { id: 3, title: 'Auto sales show signs of rural recovery in December', source: 'Livemint', time: '5h ago', sentiment: 'positive' },
    { id: 4, title: 'Global inflation concerns weigh on emerging markets', source: 'Livemint', time: '8h ago', sentiment: 'negative' },
  ];
}

export async function getMarketData(req, res) {
  try {
    // 1. Live Indices
    const nifty = await getQuote('^NSEI');
    const sensex = await getQuote('^BSESN');
    
    // 2. Fetch tracking stocks sequentially (using cache, so very fast on hits)
    const symbols = ['TCS.NS', 'RELIANCE.NS', 'HDFCBANK.NS', 'INFY.NS', 'ICICIBANK.NS', 'SBIN.NS', 'BHARTIARTL.NS'];
    const quotes = [];
    for (const sym of symbols) {
      try {
        const q = await getQuote(sym);
        if (q) quotes.push(q);
      } catch (err) {
        console.error(`[MarketData] Error getting quote for ${sym}:`, err.message);
      }
    }
    
    // 3. Trending Stocks (first 4 quotes)
    const trending = quotes.slice(0, 4).map(q => ({
      symbol: q.symbol,
      name: q.name,
      price: q.price || 0,
      change: q.change_pct != null ? parseFloat(q.change_pct.toFixed(2)) : 0,
      volume: q.volume ? (q.volume > 1000000 ? `${(q.volume / 1000000).toFixed(1)}M` : `${(q.volume / 1000).toFixed(1)}K`) : 'N/A'
    }));
    
    // 4. Top Gainer & Loser
    let topGainer = { symbol: 'N/A', name: 'N/A', change: 0 };
    let topLoser = { symbol: 'N/A', name: 'N/A', change: 0 };
    
    if (quotes.length > 0) {
      const sorted = [...quotes].sort((a, b) => (b.change_pct ?? 0) - (a.change_pct ?? 0));
      const gainer = sorted[0];
      const loser = sorted[sorted.length - 1];
      
      if (gainer) {
        topGainer = {
          symbol: gainer.symbol.split('.')[0],
          name: gainer.name,
          change: gainer.change_pct != null ? parseFloat(gainer.change_pct.toFixed(2)) : 0
        };
      }
      if (loser) {
        topLoser = {
          symbol: loser.symbol.split('.')[0],
          name: loser.name,
          change: loser.change_pct != null ? parseFloat(loser.change_pct.toFixed(2)) : 0
        };
      }
    }
    
    // 5. Fear & Greed Index
    const niftyChange = nifty?.change_pct ?? 0;
    const fearGreed = Math.min(Math.max(Math.round(55 + niftyChange * 10), 10), 90);
    
    // 6. Sector Performance
    const getAvgSectorChange = (syms) => {
      const filtered = quotes.filter(q => syms.includes(q.symbol));
      if (filtered.length === 0) return 0;
      const sum = filtered.reduce((acc, curr) => acc + (curr.change_pct ?? 0), 0);
      return parseFloat((sum / filtered.length).toFixed(2));
    };
    
    const sectors = [
      { name: 'IT Services', change: getAvgSectorChange(['TCS.NS', 'INFY.NS']) },
      { name: 'Banking', change: getAvgSectorChange(['HDFCBANK.NS', 'ICICIBANK.NS', 'SBIN.NS']) },
      { name: 'Energy', change: getAvgSectorChange(['RELIANCE.NS']) },
      { name: 'Telecom', change: getAvgSectorChange(['BHARTIARTL.NS']) }
    ].map(sec => ({
      ...sec,
      trend: sec.change >= 0 ? 'up' : 'down'
    }));
    
    // 7. Livemint RSS News
    const news = await fetchLiveMarketNews();
    
    return success(res, {
      nifty: nifty ? { price: nifty.price, change: nifty.change_pct } : null,
      sensex: sensex ? { price: sensex.price, change: sensex.change_pct } : null,
      fearGreed,
      topGainer,
      topLoser,
      trending,
      sectors,
      news
    });
  } catch (err) {
    console.error('[StockController] getMarketData error:', err);
    return error(res, 'Failed to fetch market data');
  }
}

export async function chatWithAssistant(req, res) {
  try {
    const { message, history } = req.body;
    if (!message) {
      return error(res, 'Message is required', 400);
    }
    
    const response = await getChatResponse(message, history || []);
    return success(res, { response });
  } catch (err) {
    console.error('[StockController] chatWithAssistant error:', err);
    return error(res, err.message || 'Failed to chat with AI');
  }
}

export async function compareStocksExplain(req, res) {
  try {
    const { symbols } = req.body;
    if (!symbols || !Array.isArray(symbols) || symbols.length < 2) {
      return error(res, 'Provide at least 2 symbols for AI analysis', 400);
    }
    
    const stocks = [];
    const sectors = new Set();
    for (const sym of symbols) {
      const quote = await getQuote(sym);
      const profile = await getProfile(sym);
      const summary = await getSummary(sym);
      if (quote) {
        stocks.push({
          symbol: sym,
          name: quote.name,
          sector: profile?.sector || null,
          trailing_pe: summary?.trailing_pe ?? null,
          roce: summary?.roce ?? null,
          roe: summary?.roe ?? null,
          debt_equity: summary?.debt_equity ?? null,
          ebitda_margin: summary?.ebitda_margin ?? null,
        });
        if (profile?.sector) {
          sectors.add(profile.sector);
        }
      }
    }
    
    let benchmarks = [];
    if (sectors.size > 0) {
      const firstSector = Array.from(sectors)[0];
      benchmarks = getSectorBenchmarks(firstSector);
    }
    
    const analysis = await compareStocksExplanation(stocks, benchmarks);
    return success(res, { analysis });
  } catch (err) {
    console.error('[StockController] compareStocksExplain error:', err);
    return error(res, err.message || 'Failed to generate AI comparison');
  }
}
