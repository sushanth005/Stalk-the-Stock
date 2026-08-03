import { getDb } from '../db/schema.js';
import { getSectorOverview, getSectorBenchmarks, getCompaniesBySector } from '../services/sectorService.js';
import { getQuote, getSummary } from '../services/yahooFinanceService.js';
import { success, error } from '../utils/response.js';

export async function getSectors(req, res) {
  try {
    const overview = getSectorOverview();
    return success(res, overview);
  } catch (err) {
    console.error('[SectorController] getSectors error:', err);
    return error(res, 'Failed to fetch sectors');
  }
}

export async function getSectorDetail(req, res) {
  try {
    const sector = decodeURIComponent(req.params.sector);
    const benchmarks = getSectorBenchmarks(sector);
    if (!benchmarks || benchmarks.length === 0) {
      return error(res, `Sector "${sector}" not found`, 404);
    }
    
    const dbCompanies = getCompaniesBySector(sector);
    const companies = [];
    
    for (const comp of dbCompanies) {
      try {
        const quote = await getQuote(comp.symbol);
        const summary = await getSummary(comp.symbol);
        companies.push({
          ...comp,
          price: quote?.price ?? null,
          change_pct: quote?.change_pct ?? null,
          pe: summary?.trailing_pe ?? null,
          roce: summary?.roce ?? null,
          roe: summary?.roe ?? null,
          debt_equity: summary?.debt_equity ?? null,
          ebitda_margin: summary?.ebitda_margin ?? null,
        });
      } catch (err) {
        console.error(`[SectorController] Error fetching details for ${comp.symbol}:`, err.message);
        companies.push({
          ...comp,
          price: null,
          change_pct: null,
          pe: null,
          roce: null,
          roe: null,
          debt_equity: null,
          ebitda_margin: null,
        });
      }
    }
    
    return success(res, { sector, benchmarks, companies });
  } catch (err) {
    console.error('[SectorController] getSectorDetail error:', err);
    return error(res, 'Failed to fetch sector details');
  }
}
