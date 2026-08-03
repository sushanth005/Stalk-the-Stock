import { getDb } from '../db/schema.js';

export function getSectorBenchmarks(sector) {
  const db = getDb();
  return db.prepare('SELECT * FROM sector_benchmarks WHERE sector = ?').all(sector);
}

export function getAllSectors() {
  const db = getDb();
  return db.prepare('SELECT DISTINCT sector FROM sector_benchmarks').all().map(r => r.sector);
}

export function compareToSector(symbol, financials, sector) {
  if (!sector || !financials) return [];
  
  const benchmarks = getSectorBenchmarks(sector);
  if (!benchmarks || benchmarks.length === 0) return [];

  const comparison = [];

  for (const bench of benchmarks) {
    const value = financials[bench.key_ratio];
    if (value === null || value === undefined) continue;
    
    // For ratios where lower is better
    const isLowerBetter = ['debt_equity', 'pe'].includes(bench.key_ratio);
    
    let status = 'neutral';
    if (isLowerBetter) {
      if (value < bench.healthy_min) status = 'good';
      else if (value > bench.healthy_max) status = 'bad';
      else status = 'neutral';
    } else {
      if (value > bench.healthy_max) status = 'good';
      else if (value < bench.healthy_min) status = 'bad';
      else status = 'neutral';
    }

    comparison.push({
      ratio: bench.key_ratio,
      value: value,
      min: bench.healthy_min,
      max: bench.healthy_max,
      status,
      label: getRatioLabel(bench.key_ratio)
    });
  }

  return comparison;
}

function getRatioLabel(ratio) {
  const labels = {
    pe: 'P/E Ratio',
    roce: 'ROCE (%)',
    roe: 'ROE (%)',
    debt_equity: 'Debt to Equity',
    ebitda_margin: 'EBITDA Margin (%)',
    nim: 'NIM (%)'
  };
  return labels[ratio] || ratio;
}

export function getCompaniesBySector(sector) {
  const db = getDb();
  return db.prepare('SELECT * FROM companies WHERE sector = ? ORDER BY market_cap DESC').all(sector);
}

export function getSectorOverview() {
  const sectors = getAllSectors();
  const overview = [];
  
  for (const sector of sectors) {
    const benchmarks = getSectorBenchmarks(sector);
    const companies = getCompaniesBySector(sector);
    overview.push({
      sector,
      benchmarks,
      companies
    });
  }
  return overview;
}
