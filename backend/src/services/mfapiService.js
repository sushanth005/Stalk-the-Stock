import axios from 'axios';
import { cacheService, FUND_TTL } from './cacheService.js';

const MFAPI_BASE = 'https://api.mfapi.in';

const client = axios.create({
  baseURL: MFAPI_BASE,
  timeout: 15000,
  headers: { 'Accept': 'application/json' },
});

/**
 * Search mutual funds by query
 */
export async function searchFunds(query) {
  const cacheKey = `mf:search:${query.toLowerCase()}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await client.get('/mf/search', { params: { q: query } });
    const results = (data || []).slice(0, 20).map((f) => ({
      scheme_code: String(f.schemeCode),
      name: f.schemeName || '',
    }));

    cacheService.set(cacheKey, results, FUND_TTL);
    return results;
  } catch (err) {
    console.error('[MFAPIService] searchFunds error:', err.message);
    return [];
  }
}

function parseDate(dateStr) {
  const months = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  };
  const parts = dateStr.split('-');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = months[parts[1].toLowerCase()];
  const year = parseInt(parts[2], 10);
  return new Date(year, month, day);
}

function calculateReturns(navHistory, years) {
  if (!navHistory || navHistory.length < 2) return 0;
  
  const latestNav = parseFloat(navHistory[0].nav);
  const latestDate = parseDate(navHistory[0].date);
  if (!latestDate || isNaN(latestNav)) return 0;
  
  const targetTime = latestDate.getTime() - years * 365 * 24 * 60 * 60 * 1000;
  
  let closestRecord = null;
  let minDiff = Infinity;
  
  for (const record of navHistory) {
    const d = parseDate(record.date);
    if (!d) continue;
    const diff = Math.abs(d.getTime() - targetTime);
    if (diff < minDiff) {
      minDiff = diff;
      closestRecord = record;
    }
  }
  
  if (!closestRecord) return 0;
  const pastNav = parseFloat(closestRecord.nav);
  if (pastNav === 0 || isNaN(pastNav)) return 0;
  
  return ((latestNav - pastNav) / pastNav) * 100;
}

/**
 * Get fund details including recent NAV history
 */
export async function getFundDetails(schemeCode) {
  const cacheKey = `mf:detail:${schemeCode}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await client.get(`/mf/${schemeCode}`);

    if (!data || data.status === 'ERROR') return null;

    const meta = data.meta || {};
    const fullHistory = data.data || [];
    const navHistory = fullHistory.slice(0, 30);

    const returns_1y = calculateReturns(fullHistory, 1);
    const returns_3y = calculateReturns(fullHistory, 3);
    const returns_5y = calculateReturns(fullHistory, 5);

    const result = {
      scheme_code: String(schemeCode),
      name: meta.scheme_name || '',
      fund_house: meta.fund_house || '',
      category: meta.scheme_category || '',
      nav: navHistory[0]?.nav ? parseFloat(navHistory[0].nav) : null,
      nav_date: navHistory[0]?.date || null,
      returns_1y,
      returns_3y,
      returns_5y,
      nav_history: navHistory.map((d) => ({
        date: d.date,
        nav: parseFloat(d.nav),
      })),
    };

    cacheService.set(cacheKey, result, FUND_TTL);
    return result;
  } catch (err) {
    console.error(`[MFAPIService] getFundDetails error for ${schemeCode}:`, err.message);
    return null;
  }
}

/**
 * Curated list of popular Indian mutual fund scheme codes
 */
export function getTopFundCodes() {
  return [
    '120503', // Mirae Asset Large Cap Fund
    '100356', // HDFC Top 100 Fund
    '119598', // Axis Bluechip Fund
    '118834', // Kotak Flexicap Fund
    '119775', // SBI Small Cap Fund
    '125354', // Parag Parikh Flexi Cap Fund
    '120621', // Axis Small Cap Fund
    '112090', // Nippon India Small Cap Fund
    '130503', // Quant Active Fund
    '100044', // Franklin India Prima Fund
  ];
}
