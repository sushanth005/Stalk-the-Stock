import React, { useState } from 'react';
import { Stock } from '../types';
import { compareStocks, explainComparison } from '../lib/api';
import SearchBar from '../components/Search/SearchBar';
import { X, Loader2, Sparkles } from 'lucide-react';
import EmptyState from '../components/UI/EmptyState';
import { motion } from 'framer-motion';
import BackButton from '../components/UI/BackButton';

export default function ComparePage() {
  const [symbols, setSymbols] = useState<string[]>(['TCS.NS', 'INFY.NS']);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [generatingAi, setGeneratingAi] = useState(false);

  React.useEffect(() => {
    setAiAnalysis(null);
    if (symbols.length > 0) {
      setLoading(true);
      compareStocks(symbols)
        .then(setStocks)
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setStocks([]);
    }
  }, [symbols]);

  const removeSymbol = (symbol: string) => {
    setSymbols(prev => prev.filter(s => s !== symbol));
  };

  const handleGenerateAi = async () => {
    setGeneratingAi(true);
    setAiAnalysis(null);
    try {
      const analysis = await explainComparison(symbols);
      setAiAnalysis(analysis);
    } catch (e) {
      console.error(e);
      setAiAnalysis("Failed to generate AI analysis. Please try again.");
    } finally {
      setGeneratingAi(false);
    }
  };

  const metrics = [
    { key: 'price', label: 'Price (₹)' },
    { key: 'market_cap', label: 'Market Cap (Cr)' },
    { key: 'pe', label: 'P/E Ratio' },
    { key: 'roe', label: 'ROE (%)' },
    { key: 'roce', label: 'ROCE (%)' },
    { key: 'debt_equity', label: 'Debt to Equity' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto p-4 sm:p-6"
    >
      <BackButton />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 relative z-20">
        <div>
          <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Compare Stocks</h1>
          <p className="text-tv-secondary text-sm">Add up to 4 stocks to compare metrics side-by-side with AI analysis.</p>
        </div>
        <div className="w-full md:w-96 relative">
           <SearchBar onSelect={(symbol) => {
             if (symbols.length >= 4) {
               alert("You can compare a maximum of 4 stocks.");
               return;
             }
             if (symbols.includes(symbol)) {
               alert("This stock is already added to comparison.");
               return;
             }
             setSymbols(prev => [...prev, symbol]);
           }} />
        </div>
      </div>

      {symbols.length === 0 ? (
        <EmptyState 
          icon={<Loader2 className="w-8 h-8 text-tv-secondary" />} 
          title="No stocks selected" 
          description="Search and select stocks to start comparing." 
        />
      ) : loading ? (
        <div className="flex justify-center p-32"><Loader2 className="w-10 h-10 animate-spin text-accent-blue" /></div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.5 }}
          className="space-y-8 relative z-10"
        >
          {/* Table Container */}
          <div className="card overflow-x-auto bg-tv-panel/80">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="border-b border-white/5 bg-black/40">
                  <th className="p-6 text-tv-secondary font-semibold uppercase tracking-wider text-xs w-48">Metrics</th>
                  {stocks.map(stock => (
                    <th key={stock.symbol} className="p-6 min-w-[200px] relative group">
                      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <div className="text-xl font-bold text-tv-primary tracking-tight">{stock.symbol.split('.')[0]}</div>
                          <div className="text-xs text-tv-secondary font-medium truncate max-w-[150px] mt-1">{stock.name}</div>
                        </div>
                        <button 
                          onClick={() => removeSymbol(stock.symbol)} 
                          className="text-tv-secondary hover:text-negative hover:bg-negative/10 p-1.5 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {metrics.map((metric, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={metric.key} 
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="p-6 text-sm font-semibold text-tv-primary group-hover:text-accent-light transition-colors">{metric.label}</td>
                    {stocks.map(stock => (
                      <td key={stock.symbol} className="p-6 text-sm font-medium text-tv-primary">
                        {metric.key === 'market_cap' 
                          ? (stock[metric.key as keyof Stock] as number / 10000000).toFixed(2)
                          : (stock[metric.key as keyof Stock] as number)?.toFixed(2) || '-'}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* AI Analysis Section */}
          <div className="card p-6 bg-gradient-to-br from-tv-panel/90 to-tv-panel/50 border-accent-green/20 relative overflow-hidden">
            {/* Glow decor */}
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-accent-green/5 blur-3xl rounded-full pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10">
              <div>
                <h3 className="text-xl font-bold text-tv-primary flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-accent-green animate-pulse" />
                  AI Comparison Insights
                </h3>
                <p className="text-xs text-tv-secondary mt-1">
                  Compare ratios, valuations, and get a professional analyst summary.
                </p>
              </div>
              {symbols.length >= 2 && (
                <button
                  onClick={handleGenerateAi}
                  disabled={generatingAi}
                  className="btn-primary py-2.5 px-4 flex items-center gap-2 shadow-lg shadow-accent-green/10"
                >
                  {generatingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analysing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate AI Analysis</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="relative z-10">
              {generatingAi ? (
                <div className="space-y-3 py-4">
                  <div className="h-4 bg-tv-border/50 rounded-full w-3/4 animate-pulse" />
                  <div className="h-4 bg-tv-border/30 rounded-full w-5/6 animate-pulse" />
                  <div className="h-4 bg-tv-border/40 rounded-full w-2/3 animate-pulse" />
                </div>
              ) : aiAnalysis ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-tv-primary leading-relaxed whitespace-pre-wrap bg-black/20 p-5 rounded-xl border border-tv-border/30 text-sm"
                >
                  {aiAnalysis}
                </motion.div>
              ) : (
                <div className="text-center py-8 border border-dashed border-tv-border/50 rounded-xl bg-tv-bg/10">
                  <p className="text-sm text-tv-secondary">
                    {symbols.length < 2 
                      ? "Select at least 2 stocks to enable AI Comparison."
                      : "Click the button above to generate a side-by-side AI analysis."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
