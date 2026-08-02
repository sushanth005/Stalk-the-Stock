import React, { useState } from 'react';
import { Stock } from '../types';
import { compareStocks } from '../lib/api';
import SearchBar from '../components/Search/SearchBar';
import { X, Loader2 } from 'lucide-react';
import EmptyState from '../components/UI/EmptyState';
import { motion } from 'framer-motion';

export default function ComparePage() {
  const [symbols, setSymbols] = useState<string[]>(['TCS.NS', 'INFY.NS']);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6 relative z-20">
        <div>
          <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Compare Stocks</h1>
          <p className="text-tv-secondary text-sm">Add up to 4 stocks to compare metrics side-by-side with AI analysis.</p>
        </div>
        <div className="w-full md:w-96 relative">
           <SearchBar />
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
          className="overflow-x-auto pb-8 relative z-10"
        >
          <div className="card min-w-[800px] overflow-hidden bg-tv-panel/80">
            <table className="w-full text-left">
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
        </motion.div>
      )}
    </motion.div>
  );
}
