import React, { useEffect, useState } from 'react';
import { SectorOverview, Company } from '../types';
import { getSectors, getSectorDetail } from '../lib/api';
import { Loader2, Layers, ArrowUpRight, TrendingUp, HelpCircle } from 'lucide-react';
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
      <div className="flex flex-col">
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
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Market Sectors</h1>
        <p className="text-tv-secondary text-sm">Analyze industry-specific financial metrics and benchmark active companies.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Tabs */}
          <div className="w-full lg:w-1/4 space-y-2 relative z-20">
            {uniqueSectors.map(sector => (
              <button
                key={sector}
                onClick={() => setActiveSector(sector)}
                className={`w-full text-left px-4 py-3.5 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                  activeSector === sector 
                    ? 'bg-accent-green text-white shadow-lg shadow-accent-green/20 font-semibold' 
                    : 'bg-tv-panel text-tv-primary border border-tv-border/20 hover:bg-tv-border hover:border-tv-border/50'
                }`}
              >
                <span>{sector}</span>
                <Layers className="w-4 h-4 opacity-50" />
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex-1 space-y-8 relative z-10">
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
                className="space-y-8"
              >
                {/* 1. Industry Benchmarks Grid */}
                <div className="card p-6">
                  <h2 className="text-xl font-bold text-tv-primary mb-6 border-b border-tv-border pb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-accent-green" />
                    {activeSector} Industry Benchmarks
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeSectorDetail.benchmarks.map((benchmark: any, i: number) => (
                      <div key={i} className="bg-tv-bg/50 p-4 rounded-xl border border-tv-border/50 flex flex-col justify-between hover:border-accent-green/30 transition-all">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-tv-primary text-base">{getRatioLabel(benchmark.key_ratio)}</h4>
                            <Badge variant="info">{benchmark.healthy_min} - {benchmark.healthy_max}</Badge>
                          </div>
                          <p className="text-xs text-tv-secondary mt-2 leading-relaxed">{benchmark.notes}</p>
                        </div>
                        
                        {/* Visual Range representation */}
                        <div className="mt-4 pt-4 border-t border-tv-border/30">
                          <div className="h-2 bg-tv-border rounded-full relative">
                            <div className="absolute top-0 bottom-0 left-1/4 right-1/4 bg-accent-green/30 rounded-full" />
                            <div className="absolute -top-1 w-1.5 h-4 bg-tv-secondary left-1/4 rounded-full" />
                            <div className="absolute -top-1 w-1.5 h-4 bg-tv-secondary right-1/4 rounded-full" />
                          </div>
                          <div className="flex justify-between text-[10px] text-tv-muted mt-1 font-medium">
                            <span>Low</span>
                            <span>Healthy Range</span>
                            <span>High</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Sector Comparison Matrix (Table) */}
                <div className="card p-6 overflow-hidden">
                  <div className="flex justify-between items-center mb-6 border-b border-tv-border pb-4">
                    <h2 className="text-xl font-bold text-tv-primary flex items-center gap-2">
                      <Layers className="w-5 h-5 text-accent-green" />
                      Financial Comparison Matrix
                    </h2>
                    <div className="text-[10px] text-tv-secondary flex items-center gap-3 font-semibold">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-accent-green/20 border border-accent-green/30" /> Optimal / Outperforming</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-negative/20 border border-negative/30" /> Off-Benchmark</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[750px]">
                      <thead>
                        <tr className="border-b border-tv-border/50 text-tv-secondary text-xs uppercase font-bold tracking-wider">
                          <th className="pb-4">Company</th>
                          <th className="pb-4">Price</th>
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

                {/* 3. Constituent Companies Directory (Cards) */}
                <div className="card p-6">
                  <h2 className="text-xl font-bold text-tv-primary mb-6 border-b border-tv-border pb-4">
                    Company Directory Listing
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSectorDetail.companies.map((company: Company) => (
                      <Link
                        key={company.symbol}
                        to={`/stock/${company.symbol}`}
                        className="group p-5 bg-tv-bg/40 hover:bg-accent-green/5 border border-tv-border hover:border-accent-green/30 rounded-xl transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_15px_rgba(34,197,94,0.05)] cursor-pointer"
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
                          <p className="text-xs text-tv-secondary line-clamp-2 mt-2 leading-relaxed">
                            {company.description}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-tv-border/30 flex justify-between items-center text-xs">
                          <span className="text-tv-muted">Industry: <span className="text-tv-secondary font-medium">{company.industry}</span></span>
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
              <div className="card p-10 text-center text-tv-secondary">
                Sector details could not be loaded.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
