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

    // Merge: DB results first, then API results (dedup by scheme_code), limit total to 9
    const dbCodes = new Set(dbResults.map((f) => String(f.scheme_code)));
    const apiFiltered = apiResults
      .filter((f) => !dbCodes.has(f.scheme_code))
      .slice(0, Math.max(0, 9 - dbResults.length));

    const mergedToEnrich = [
      ...dbResults,
      ...apiFiltered.map((f) => ({ scheme_code: f.scheme_code, name: f.name })),
    ];

    const enrichedMerged = [];
    for (const fund of mergedToEnrich) {
      if (fund.nav !== undefined) {
        enrichedMerged.push(fund);
      } else {
        try {
          const detail = await getFundDetails(fund.scheme_code);
          if (detail) {
            let risk = 'Moderate';
            const cat = (detail.category || '').toLowerCase();
            if (cat.includes('equity') || cat.includes('small cap') || cat.includes('mid cap') || cat.includes('growth')) {
              risk = 'Very High';
            } else if (cat.includes('hybrid') || cat.includes('balanced')) {
              risk = 'High';
            } else if (cat.includes('debt') || cat.includes('bond')) {
              risk = 'Moderate';
            } else if (cat.includes('liquid') || cat.includes('treasury')) {
              risk = 'Low';
            }
            
            enrichedMerged.push({
              scheme_code: fund.scheme_code,
              name: detail.name || fund.name,
              fund_house: detail.fund_house || 'Indian Mutual Fund',
              category: detail.category || 'Mutual Fund',
              subcategory: detail.category || 'Direct Plan',
              risk,
              nav: detail.nav || 10.0,
              returns_1y: detail.returns_1y || 0.0,
              returns_3y: detail.returns_3y || 0.0,
              returns_5y: detail.returns_5y || 0.0,
              aum: fund.aum || 12450, // default placeholder
              min_sip: 500
            });
          } else {
            enrichedMerged.push(fund);
          }
        } catch (err) {
          console.error(`Failed to enrich fund ${fund.scheme_code}:`, err.message);
          enrichedMerged.push(fund);
        }
      }
    }

    return success(res, enrichedMerged);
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
