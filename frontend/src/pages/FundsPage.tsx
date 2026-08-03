import React, { useState, useEffect } from 'react';
import { MutualFund } from '../types';
import { searchFunds, getTopFunds, getFund, sendChatMessage } from '../lib/api';
import { Search, TrendingUp, Filter, Loader2, X, Sparkles, Brain, Award, ShieldAlert, BarChart3 } from 'lucide-react';
import Badge from '../components/UI/Badge';
import BackButton from '../components/UI/BackButton';
import { motion, AnimatePresence } from 'framer-motion';

export default function FundsPage() {
  const [funds, setFunds] = useState<MutualFund[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  
  // Detail Modal States
  const [selectedFundSummary, setSelectedFundSummary] = useState<MutualFund | null>(null);
  const [fundDetail, setFundDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    getTopFunds().then(setFunds).finally(() => setLoading(false));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const results = query ? await searchFunds(query) : await getTopFunds();
      setFunds(results);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (fund: MutualFund) => {
    setSelectedFundSummary(fund);
    setFundDetail(null);
    setAiAnalysis('');
    setDetailLoading(true);
    
    try {
      const details = await getFund(fund.scheme_code);
      setFundDetail(details);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleGenerateAIAnalysis = async () => {
    if (!selectedFundSummary) return;
    setAiLoading(true);
    setAiAnalysis('');
    
    const fund = { ...selectedFundSummary, ...(fundDetail || {}) };
    
    const prompt = `Provide a concise, beginner-friendly 3-sentence analysis of this Indian Mutual Fund:
    Name: ${fund.name}
    Fund House: ${fund.fund_house || 'N/A'}
    Category: ${fund.category || 'N/A'}
    Risk Profile: ${fund.risk || 'N/A'} Risk
    Returns: 1-Year: ${fund.returns_1y ? fund.returns_1y.toFixed(2) + '%' : 'N/A'}, 3-Year: ${fund.returns_3y ? fund.returns_3y.toFixed(2) + '%' : 'N/A'}, 5-Year: ${fund.returns_5y ? fund.returns_5y.toFixed(2) + '%' : 'N/A'}
    AUM (Assets): ₹${fund.aum ? fund.aum.toFixed(2) + ' Cr' : 'N/A'}
    Current NAV: ₹${fund.nav ? fund.nav.toFixed(2) : 'N/A'}
    
    Format:
    Sentence 1: Focus on returns relative to category and AUM scale.
    Sentence 2: Evaluate the risk rating vs returns efficiency.
    Sentence 3: Provide a clear recommendation/takeaway for long-term investors.`;

    try {
      const response = await sendChatMessage(prompt, []);
      setAiAnalysis(response);
    } catch (err) {
      console.error(err);
      setAiAnalysis('Unable to generate AI analysis at the moment. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  // SVG Chart Plotter
  const renderNavChart = (history: { date: string; nav: number }[]) => {
    if (!history || history.length < 2) return null;
    
    const sorted = [...history].reverse(); // oldest first
    const navs = sorted.map(h => h.nav);
    const min = Math.min(...navs);
    const max = Math.max(...navs);
    const range = max - min || 1;
    
    const width = 500;
    const height = 150;
    
    const points = sorted.map((h, i) => {
      const x = (i / (sorted.length - 1)) * width;
      const y = height - ((h.nav - min) / range) * (height - 30) - 15;
      return { x, y };
    });
    
    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${width.toFixed(1)} ${height.toFixed(1)} L 0 ${height.toFixed(1)} Z`;
    
    const isUp = sorted[sorted.length - 1].nav >= sorted[0].nav;
    const strokeColor = isUp ? '#39b549' : '#ea4335';
    const gradientId = `areaGrad-${selectedFundSummary?.scheme_code}`;

    return (
      <div className="w-full bg-tv-bg/50 border border-tv-border/20 rounded-xl p-4.5">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-1.5 text-xs text-tv-secondary font-semibold">
            <BarChart3 className="w-3.5 h-3.5 text-accent-green" />
            <span>30-Day NAV Trajectory</span>
          </div>
          <div className="text-[10px] text-tv-muted font-mono">
            {sorted[0].date} → {sorted[sorted.length - 1].date}
          </div>
        </div>
        
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="4 4" />
          
          {/* Gradient Area */}
          <path d={areaD} fill={`url(#${gradientId})`} />
          
          {/* Stroke Path */}
          <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          
          {/* Dots at start/end */}
          <circle cx={points[0].x} cy={points[0].y} r="3.5" fill={strokeColor} />
          <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="4.5" fill={strokeColor} stroke="#ffffff" strokeWidth="1" />
        </svg>
        
        <div className="flex justify-between text-[10px] text-tv-muted mt-2 font-mono">
          <span>Start: ₹{sorted[0].nav.toFixed(2)}</span>
          <span className="font-bold" style={{ color: strokeColor }}>
            Latest: ₹{sorted[sorted.length - 1].nav.toFixed(2)} ({isUp ? '+' : ''}{(((sorted[sorted.length - 1].nav - sorted[0].nav) / sorted[0].nav) * 100).toFixed(2)}%)
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 animate-fade-in relative">
      <BackButton />
      
      {/* Header / Search Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Mutual Funds</h1>
          <p className="text-tv-secondary text-sm">Discover and analyze top performing Indian mutual funds.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto relative z-20">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tv-secondary" />
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search funds (e.g. Tata, Growth)..." 
              className="w-full bg-tv-panel border border-tv-border/20 rounded-xl py-2.5 pl-9 pr-4 text-xs text-tv-primary focus:border-accent-green outline-none font-medium"
            />
          </div>
          <button type="submit" className="btn-primary py-2 px-4 text-xs font-bold uppercase tracking-wider cursor-pointer">
            Search
          </button>
        </form>
      </div>

      {/* Funds Grid List */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
          {funds.map(fund => (
            <div 
              key={fund.scheme_code} 
              onClick={() => handleOpenDetail(fund)}
              className="card p-5 hover:border-accent-green/40 transition-all duration-300 cursor-pointer group flex flex-col justify-between hover:shadow-[0_0_15px_rgba(57,181,73,0.04)]"
            >
              <div>
                <div className="mb-3">
                  <h3 className="font-bold text-tv-primary text-base mb-1.5 group-hover:text-accent-green transition-colors line-clamp-2">{fund.name}</h3>
                  <p className="text-xs text-tv-muted font-medium">{fund.fund_house}</p>
                </div>
                
                <div className="flex gap-2 mb-4">
                  <Badge variant="default">{fund.category || 'Mutual Fund'}</Badge>
                  {fund.risk && (
                    <Badge variant={fund.risk === 'High' ? 'danger' : fund.risk === 'Moderate' ? 'warning' : 'success'}>
                      {fund.risk} Risk
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                {fund.returns_1y !== undefined && fund.returns_1y !== null && (
                  <div className="grid grid-cols-3 gap-3 py-3 border-y border-tv-border/20 mb-4">
                    <div>
                      <div className="text-[10px] text-tv-muted mb-0.5 font-bold uppercase tracking-wider">1Y Return</div>
                      <div className="font-bold text-sm text-positive font-mono">+{fund.returns_1y.toFixed(2)}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-tv-muted mb-0.5 font-bold uppercase tracking-wider">3Y Return</div>
                      <div className="font-bold text-sm text-positive font-mono">+{fund.returns_3y.toFixed(2)}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-tv-muted mb-0.5 font-bold uppercase tracking-wider">5Y Return</div>
                      <div className="font-bold text-sm text-positive font-mono">+{fund.returns_5y.toFixed(2)}%</div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-tv-muted font-medium">NAV: </span>
                    <span className="text-tv-primary font-bold font-mono">₹{fund.nav?.toFixed(2) || '-'}</span>
                  </div>
                  {fund.aum && (
                    <div>
                      <span className="text-tv-muted font-medium">Size: </span>
                      <span className="text-tv-primary font-bold font-mono">₹{fund.aum.toFixed(0)} Cr</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {funds.length === 0 && (
            <div className="col-span-full card p-10 text-center text-tv-secondary bg-tv-panel/90">
              No mutual funds found matching "{query}".
            </div>
          )}
        </div>
      )}

      {/* Glassmorphic Fund Detail Modal */}
      <AnimatePresence>
        {selectedFundSummary && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            
            {/* Dark blur backdrop overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFundSummary(null)}
              className="absolute inset-0 bg-tv-bg/80 backdrop-blur-sm"
            />
            
            {/* Modal Body Container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="card w-full max-w-2xl bg-tv-panel/95 border-accent-green/20 overflow-y-auto max-h-[90vh] relative z-10 shadow-2xl p-6 flex flex-col gap-6"
            >
              {/* Close Button */}
              <button 
                onClick={() => setSelectedFundSummary(null)}
                className="absolute top-4 right-4 text-tv-secondary hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                title="Close details"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title Header */}
              <div>
                <h2 className="text-xl font-extrabold text-tv-primary pr-8 leading-snug tracking-tight">
                  {selectedFundSummary.name}
                </h2>
                <p className="text-xs text-tv-muted font-semibold mt-1.5 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-accent-green" />
                  <span>{selectedFundSummary.fund_house}</span>
                </p>
                <div className="flex gap-2.5 mt-3">
                  <Badge variant="default">{selectedFundSummary.category || 'Mutual Fund'}</Badge>
                  {selectedFundSummary.risk && (
                    <Badge variant={selectedFundSummary.risk === 'High' ? 'danger' : selectedFundSummary.risk === 'Moderate' ? 'warning' : 'success'}>
                      {selectedFundSummary.risk} Risk Profile
                    </Badge>
                  )}
                  <span className="text-[10px] text-tv-muted font-semibold font-mono bg-white/5 px-2 py-0.5 rounded border border-white/5">
                    Scheme Code: {selectedFundSummary.scheme_code}
                  </span>
                </div>
              </div>

              {/* Fund Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-tv-bg/30 border border-tv-border/20 rounded-2xl">
                <div>
                  <div className="text-[10px] text-tv-muted mb-1 font-bold uppercase tracking-wider">Current NAV</div>
                  <div className="text-base font-extrabold text-tv-primary font-mono">₹{selectedFundSummary.nav?.toFixed(2) || '-'}</div>
                </div>
                <div>
                  <div className="text-[10px] text-tv-muted mb-1 font-bold uppercase tracking-wider">AUM Size</div>
                  <div className="text-base font-extrabold text-tv-primary font-mono">₹{selectedFundSummary.aum ? selectedFundSummary.aum.toFixed(1) + ' Cr' : '-'}</div>
                </div>
                <div>
                  <div className="text-[10px] text-tv-muted mb-1 font-bold uppercase tracking-wider">1Y Return</div>
                  <div className="text-base font-extrabold text-positive font-mono">+{selectedFundSummary.returns_1y?.toFixed(2)}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-tv-muted mb-1 font-bold uppercase tracking-wider">5Y Return</div>
                  <div className="text-base font-extrabold text-positive font-mono">+{selectedFundSummary.returns_5y?.toFixed(2)}%</div>
                </div>
              </div>

              {/* Dynamic Live Detail Data */}
              {detailLoading ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-accent-green mb-2" />
                  <span className="text-xs text-tv-secondary font-semibold">Fetching recent NAV history from api.mfapi.in...</span>
                </div>
              ) : fundDetail ? (
                <div className="space-y-6">
                  {/* Plot NAV Trend Chart */}
                  {fundDetail.nav_history && renderNavChart(fundDetail.nav_history)}
                  
                  {/* AI Analysis Block */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-tv-primary uppercase tracking-widest flex items-center gap-1.5">
                        <Brain className="w-4 h-4 text-accent-green animate-pulse" />
                        AI Financial Overview
                      </h4>
                      {!aiAnalysis && !aiLoading && (
                        <button
                          onClick={handleGenerateAIAnalysis}
                          className="btn-primary py-1.5 px-3 flex items-center gap-1 cursor-pointer text-[10px] font-extrabold uppercase tracking-wider"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Analyze with Groq</span>
                        </button>
                      )}
                    </div>

                    {aiLoading ? (
                      <div className="p-4 bg-tv-bg/30 border border-tv-border/20 rounded-xl flex items-center justify-center">
                        <Loader2 className="w-5 h-5 animate-spin text-accent-green mr-2" />
                        <span className="text-xs text-tv-secondary font-medium">Groq LLaMA is evaluating mutual fund parameters...</span>
                      </div>
                    ) : aiAnalysis ? (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4.5 bg-gradient-to-br from-tv-panel to-tv-bg border border-accent-green/20 rounded-2xl relative shadow-inner overflow-hidden font-sans"
                      >
                        <div className="absolute -right-8 -bottom-8 w-20 h-20 bg-accent-green/5 blur-2xl rounded-full" />
                        <p className="text-xs text-tv-secondary leading-relaxed font-medium relative z-10">
                          {aiAnalysis}
                        </p>
                      </motion.div>
                    ) : (
                      <div className="p-4 bg-white/5 border border-dashed border-tv-border/30 rounded-xl text-center text-xs text-tv-muted font-medium">
                        Request a dynamic Groq LLaMA analysis of this mutual fund's growth, risk trade-offs, and investment recommendations.
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-negative/5 border border-negative/10 rounded-xl text-center text-xs text-negative font-medium flex items-center justify-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Failed to load details from mutual fund service.</span>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
