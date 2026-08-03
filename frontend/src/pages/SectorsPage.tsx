import React, { useEffect, useState } from 'react';
import { SectorOverview, Company } from '../types';
import { getSectors, getSectorDetail } from '../lib/api';
import { Loader2, Layers, ArrowUpRight, TrendingUp, Grid, List } from 'lucide-react';
import Badge from '../components/UI/Badge';
import { Link } from 'react-router-dom';
import BackButton from '../components/UI/BackButton';
import { motion } from 'framer-motion';

const getRatioLabel = (ratio: string) => {
  const labels: Record<string, string> = {
    pe: 'P/E Ratio',
    roce: 'ROCE (%)',
    roe: 'ROE (%)',
    debt_equity: 'Debt to Equity',
    ebitda_margin: 'EBITDA Margin (%)',
    nim: 'NIM (%)',
    npa: 'NPA (%)'
  };
  return labels[ratio] || ratio.toUpperCase();
};

const formatMarketCap = (marketCap: number) => {
  if (!marketCap) return '-';
  const inCrores = marketCap / 10000000;
  if (inCrores >= 100000) {
    return `₹${(inCrores / 100000).toFixed(2)} L Cr`;
  }
  return `₹${inCrores.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
};

export default function SectorsPage() {
  const [sectors, setSectors] = useState<SectorOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSector, setActiveSector] = useState<string | null>(null);
  
  // Detailed live state
  const [activeSectorDetail, setActiveSectorDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    getSectors().then(data => {
      setSectors(data);
      if (data.length > 0) setActiveSector(data[0].sector);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeSector) {
      setDetailLoading(true);
      getSectorDetail(activeSector)
        .then(data => {
          setActiveSectorDetail(data);
        })
        .catch(console.error)
        .finally(() => setDetailLoading(false));
    }
  }, [activeSector]);

  const uniqueSectors = sectors.map(s => s.sector);

  const getBenchmarkRange = (key: string) => {
    const b = activeSectorDetail?.benchmarks.find((bm: any) => bm.key_ratio === key);
    return b ? { min: b.healthy_min, max: b.healthy_max } : null;
  };

  const renderMetricCell = (val: number | null | undefined, key: string, isPercent = false) => {
    if (val === null || val === undefined) return <span className="text-tv-muted font-medium">-</span>;
    const range = getBenchmarkRange(key);
    if (!range) return <span className="text-tv-primary font-medium">{val.toFixed(2)}{isPercent ? '%' : ''}</span>;

    const { min, max } = range;
    let colorClass = 'text-tv-primary'; // neutral default

    if (key === 'pe') {
      if (val < min) colorClass = 'text-accent-green font-bold'; // cheap is good
      else if (val > max) colorClass = 'text-negative font-bold'; // expensive is bad
    } else if (key === 'debt_equity') {
      if (val <= max) colorClass = 'text-accent-green font-bold'; // low debt is good
      else colorClass = 'text-negative font-bold'; // high leverage is bad
    } else if (key === 'roce' || key === 'roe' || key === 'ebitda_margin' || key === 'nim') {
      if (val >= max) colorClass = 'text-accent-green font-bold'; // high return is good
      else if (val < min) colorClass = 'text-negative font-bold'; // poor return is bad
    } else if (key === 'npa') {
      if (val <= max) colorClass = 'text-accent-green font-bold'; // low bad loans is good
      else colorClass = 'text-negative font-bold';
    }

    return (
      <span className={`${colorClass} font-medium`}>
        {val.toFixed(2)}{isPercent ? '%' : ''}
      </span>
    );
  };

  const renderPriceCell = (price: number | null | undefined, changePct: number | null | undefined) => {
    if (price === null || price === undefined) return <span className="text-tv-muted">-</span>;
    const isPositive = (changePct ?? 0) >= 0;
    return (
      <div className="flex flex-col text-left">
        <span className="text-tv-primary font-bold">₹{price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
        {changePct !== null && changePct !== undefined && (
          <span className={`text-xs font-semibold ${isPositive ? 'text-accent-green' : 'text-negative'}`}>
            {isPositive ? '+' : ''}{changePct.toFixed(2)}%
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 animate-fade-in">
      <BackButton />
      
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Market Sectors</h1>
        <p className="text-tv-secondary text-sm">Analyze industry-specific financial metrics and benchmark active companies.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
      ) : (
        <div className="space-y-8">
          
          {/* Sector Selection (Horizontal selectors on top) */}
          <div className="flex flex-wrap gap-3 pb-2 border-b border-tv-border/20 relative z-20">
            {uniqueSectors.map(sector => (
              <button
                key={sector}
                onClick={() => setActiveSector(sector)}
                className={`px-5 py-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer border text-sm font-semibold ${
                  activeSector === sector 
                    ? 'bg-accent-green text-white border-accent-light/10 shadow-lg shadow-accent-green/20 scale-[1.02]' 
                    : 'bg-tv-panel text-tv-primary border-tv-border/20 hover:bg-tv-border hover:border-tv-border/50'
                }`}
              >
                <Layers className="w-4 h-4 opacity-75" />
                <span>{sector}</span>
              </button>
            ))}
          </div>

          {/* Main Enriched Details Grid Layout */}
          <div className="w-full relative z-10">
            {detailLoading ? (
              <div className="card p-24 flex flex-col items-center justify-center text-center bg-tv-panel/80">
                <Loader2 className="w-10 h-10 animate-spin text-accent-green mb-4" />
                <p className="text-sm font-semibold text-tv-primary">Loading Live Financial Ratios...</p>
                <p className="text-xs text-tv-secondary mt-1">Fetching quotes, valuations, and margins from Yahoo Finance.</p>
              </div>
            ) : activeSectorDetail ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-10"
              >
                {/* 1. Industry Benchmarks Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <TrendingUp className="w-5 h-5 text-accent-green" />
                    <h2 className="text-xl font-bold text-tv-primary tracking-tight">
                      {activeSector} Industry Benchmarks
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    {activeSectorDetail.benchmarks.map((benchmark: any, i: number) => (
                      <div key={i} className="card p-4 sm:p-4.5 bg-tv-panel/60 border border-tv-border/30 flex flex-col justify-between hover:border-accent-green/30 transition-all hover:shadow-[0_0_15px_rgba(57,181,73,0.05)]">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-tv-primary text-sm leading-tight">{getRatioLabel(benchmark.key_ratio)}</h4>
                          </div>
                          <div className="my-2.5">
                            <span className="badge font-mono text-xs inline-block bg-accent-green/10 text-accent-green px-2 py-0.5 border border-accent-green/20">
                              Target: {benchmark.healthy_min} - {benchmark.healthy_max}
                            </span>
                          </div>
                          <p className="text-[11px] text-tv-secondary leading-relaxed mt-1 font-medium">{benchmark.notes}</p>
                        </div>
                        
                        {/* Visual Range Indicator */}
                        <div className="mt-4 pt-3.5 border-t border-tv-border/20">
                          <div className="h-1.5 bg-tv-border/30 rounded-full relative">
                            <div className="absolute top-0 bottom-0 left-1/4 right-1/4 bg-accent-green/30 rounded-full" />
                            <div className="absolute -top-0.5 w-1 h-2.5 bg-tv-secondary left-1/4 rounded-full" />
                            <div className="absolute -top-0.5 w-1 h-2.5 bg-tv-secondary right-1/4 rounded-full" />
                          </div>
                          <div className="flex justify-between text-[8px] sm:text-[9px] text-tv-muted mt-1 font-semibold">
                            <span className="w-1/3 text-left">Low</span>
                            <span className="w-1/3 text-center whitespace-nowrap">Healthy Range</span>
                            <span className="w-1/3 text-right">High</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Sector Comparison Matrix Section */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-1">
                    <div className="flex items-center gap-2">
                      <Grid className="w-5 h-5 text-accent-green" />
                      <h2 className="text-xl font-bold text-tv-primary tracking-tight">
                        Financial Comparison Matrix
                      </h2>
                    </div>
                    <div className="text-[10px] text-tv-secondary flex flex-wrap items-center gap-3 font-semibold">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-accent-green/20 border border-accent-green/30" /> Optimal Range</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-negative/20 border border-negative/30" /> Off-Benchmark</span>
                    </div>
                  </div>
                  
                  <div className="card p-6 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left min-w-[750px]">
                        <thead>
                          <tr className="border-b border-tv-border/50 text-tv-secondary text-xs uppercase font-bold tracking-wider">
                            <th className="pb-4">Company</th>
                            <th className="pb-4">Price & Daily Change</th>
                            <th className="pb-4">Market Cap</th>
                            <th className="pb-4">P/E</th>
                            <th className="pb-4">ROCE</th>
                            <th className="pb-4">ROE</th>
                            <th className="pb-4">Debt/Eq</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-tv-border/30 text-sm">
                          {activeSectorDetail.companies.map((company: Company) => (
                            <tr key={company.symbol} className="hover:bg-white/5 transition-colors group">
                              <td className="py-4 pr-4">
                                <Link to={`/stock/${company.symbol}`} className="flex flex-col group-hover:text-accent-green transition-colors cursor-pointer">
                                  <span className="font-bold text-tv-primary flex items-center gap-1">
                                    {company.name}
                                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all text-accent-green" />
                                  </span>
                                  <span className="text-xs text-tv-muted font-mono">{company.symbol}</span>
                                </Link>
                              </td>
                              <td className="py-4">{renderPriceCell(company.price, company.change_pct)}</td>
                              <td className="py-4 text-tv-primary font-medium">{formatMarketCap(company.market_cap)}</td>
                              <td className="py-4">{renderMetricCell(company.pe, 'pe')}</td>
                              <td className="py-4">{renderMetricCell(company.roce, 'roce', true)}</td>
                              <td className="py-4">{renderMetricCell(company.roe, 'roe', true)}</td>
                              <td className="py-4">{renderMetricCell(company.debt_equity, 'debt_equity')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* 3. Constituent Companies Directory Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <List className="w-5 h-5 text-accent-green" />
                    <h2 className="text-xl font-bold text-tv-primary tracking-tight">
                      Company Directory Listing
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSectorDetail.companies.map((company: Company) => (
                      <Link
                        key={company.symbol}
                        to={`/stock/${company.symbol}`}
                        className="group p-5 bg-tv-panel/60 hover:bg-accent-green/5 border border-tv-border/30 hover:border-accent-green/40 rounded-2xl transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_15px_rgba(57,181,73,0.05)] cursor-pointer"
                      >
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-bold text-tv-primary group-hover:text-accent-green transition-colors text-base">
                                {company.name}
                              </h4>
                              <span className="text-xs text-tv-muted font-mono tracking-wider">
                                {company.symbol} • {company.exchange}
                              </span>
                            </div>
                            <div className="flex flex-col items-end gap-1.5">
                              <Badge variant="success">
                                {formatMarketCap(company.market_cap)}
                              </Badge>
                              {company.price !== undefined && company.price !== null && (
                                <span className="text-xs font-mono font-bold text-tv-primary">
                                  ₹{company.price.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-tv-secondary line-clamp-2 mt-2 leading-relaxed font-medium">
                            {company.description}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-tv-border/20 flex justify-between items-center text-xs">
                          <span className="text-tv-muted">Industry: <span className="text-tv-secondary font-semibold">{company.industry}</span></span>
                          <span className="text-accent-green font-semibold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                            Analyze Stock →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="card p-10 text-center text-tv-secondary bg-tv-panel/85">
                Sector details could not be loaded.
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
