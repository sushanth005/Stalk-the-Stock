import { z } from 'zod';
import { getDb } from '../db/schema.js';
import { getQuote, getProfile, getSummary } from '../services/yahooFinanceService.js';
import { getSectorBenchmarks } from '../services/sectorService.js';
import { explainStock } from '../services/groqService.js';
import { getCachedExplanation, setCachedExplanation } from '../services/cacheService.js';
import { success, error } from '../utils/response.js';

const explainSchema = z.object({
  symbol: z.string().min(1).max(20),
  force_refresh: z.boolean().optional().default(false),
});

export async function explain(req, res) {
  try {
    const parsed = explainSchema.safeParse(req.body);
    if (!parsed.success) {
      return error(res, 'Invalid request. Provide { symbol: "TCS.NS" }', 400);
    }

    const { symbol: rawSymbol, force_refresh } = parsed.data;
    const symbol = rawSymbol.toUpperCase();
    const db = getDb();

    // Check cache first (unless force refresh)
    if (!force_refresh) {
      const cached = getCachedExplanation(symbol, db);
      if (cached) {
        return success(res, {
          explanation: cached,
          symbol,
          cached: true,
          generated_at: null,
        });
      }
    }

    // Fetch stock data sequentially
    const quote = await getQuote(symbol);
    if (!quote) {
      return error(res, `Stock "${symbol}" not found`, 404);
    }

    const profile = await getProfile(symbol);
    const summary = await getSummary(symbol);

    // Get sector benchmarks for context
    const sector = profile?.sector || null;
    const benchmarks = sector ? getSectorBenchmarks(sector) : [];

    const stockData = {
      symbol,
      name: quote.name,
      price: quote.price,
      sector,
      industry: profile?.industry,
    };

    // Generate explanation via Groq
    const explanation = await explainStock(stockData, summary || {}, benchmarks);

    // Cache result
    setCachedExplanation(symbol, explanation, db);

    return success(res, {
      explanation,
      symbol,
      cached: false,
      generated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[ExplainController] error:', err);
    const status = err.statusCode || 500;
    return error(res, err.message || 'Failed to generate explanation', status);
  }
}
