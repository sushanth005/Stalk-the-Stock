import { z } from 'zod';
import { getDb } from '../db/schema.js';
import { searchFunds as mfSearch, getFundDetails, getTopFundCodes } from '../services/mfapiService.js';
import { success, error } from '../utils/response.js';

export async function searchFunds(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return error(res, 'Query parameter q is required', 400);

    const db = getDb();

    // Search DB funds first
    const dbResults = db.prepare(`
      SELECT * FROM mutual_funds 
      WHERE name LIKE ? OR category LIKE ? OR fund_house LIKE ?
      LIMIT 10
    `).all(`%${q}%`, `%${q}%`, `%${q}%`);

    // Also search mfapi.in
    const apiResults = await mfSearch(q);

    // Merge: DB results first, then API results (dedup by scheme_code)
    const dbCodes = new Set(dbResults.map((f) => String(f.scheme_code)));
    const merged = [
      ...dbResults,
      ...apiResults
        .filter((f) => !dbCodes.has(f.scheme_code))
        .map((f) => ({ scheme_code: f.scheme_code, name: f.name })),
    ];

    return success(res, merged);
  } catch (err) {
    console.error('[FundController] searchFunds error:', err);
    return error(res, 'Failed to search funds');
  }
}

export async function getFund(req, res) {
  try {
    const { code } = req.params;
    const db = getDb();

    // Check DB first
    const dbFund = db.prepare('SELECT * FROM mutual_funds WHERE scheme_code = ?').get(String(code));

    // Also get live NAV data from mfapi
    const liveData = await getFundDetails(code);

    if (!dbFund && !liveData) {
      return error(res, 'Fund not found', 404);
    }

    const fund = {
      ...(dbFund || {}),
      ...(liveData || {}),
      scheme_code: String(code),
    };

    return success(res, fund);
  } catch (err) {
    console.error('[FundController] getFund error:', err);
    return error(res, 'Failed to fetch fund details');
  }
}

export async function getTopFunds(req, res) {
  try {
    const db = getDb();
    const funds = db.prepare('SELECT * FROM mutual_funds ORDER BY returns_5y DESC LIMIT 15').all();
    return success(res, funds);
  } catch (err) {
    console.error('[FundController] getTopFunds error:', err);
    return error(res, 'Failed to fetch top funds');
  }
}
