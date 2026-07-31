import { getDb } from '../db/schema.js';
import { getSectorOverview, getSectorBenchmarks } from '../services/sectorService.js';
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
    return success(res, { sector, benchmarks });
  } catch (err) {
    console.error('[SectorController] getSectorDetail error:', err);
    return error(res, 'Failed to fetch sector details');
  }
}
