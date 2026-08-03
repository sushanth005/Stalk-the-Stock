import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStock } from '../hooks/useStock';
import StockHeader from '../components/Stock/StockHeader';
import MetricCard from '../components/Stock/MetricCard';
import SectorComparisonChart from '../components/Stock/SectorComparisonChart';
import AIExplanation from '../components/Stock/AIExplanation';
import { StockPageSkeleton } from '../components/UI/SkeletonLoader';
import EmptyState from '../components/UI/EmptyState';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import BackButton from '../components/UI/BackButton';

export default function StockPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const { data: stock, loading, error, refetch } = useStock(symbol || '');
  const [activeTab, setActiveTab] = useState<'overview' | 'sector' | 'ai'>('overview');

  if (loading) return <StockPageSkeleton />;
  
  if (error || !stock) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <BackButton />
        <EmptyState 
          icon={<AlertCircle className="w-12 h-12 text-negative/50" />}
          title="Failed to load stock data"
          description={error || 'Stock not found'}
          action={<button onClick={refetch} className="btn-primary mt-4">Try Again</button>}
        />
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'sector', label: 'Sector Analysis' },
    { id: 'ai', label: 'AI Insights' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6"
    >
      <BackButton />
      <StockHeader stock={stock} />

      <div className="border-b border-white/10 mb-8 relative">
        <nav className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 font-medium text-sm transition-all relative ${
                activeTab === tab.id
                  ? 'text-accent-light'
                  : 'text-tv-secondary hover:text-white'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-blue rounded-t-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                />
              )}
            </button>
          ))}
        </nav>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
      >
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="card p-6 md:p-8 bg-tv-panel/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-[80px] pointer-events-none" />
              <h3 className="text-lg font-bold text-tv-primary mb-3 tracking-tight">About {stock.name}</h3>
              <p className="text-tv-primary/90 text-sm md:text-base leading-relaxed">{stock.description}</p>
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-tv-primary mb-6 flex items-center gap-2">
                Key Metrics
                <span className="w-2 h-2 rounded-full bg-accent-blue shadow-glow"></span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <MetricCard label="P/E Ratio" value={stock.pe} tooltip="Price to Earnings Ratio" />
                <MetricCard label="Forward P/E" value={stock.forward_pe} tooltip="Forward Price to Earnings" />
                <MetricCard label="ROCE" value={stock.roce} unit="%" tooltip="Return on Capital Employed" />
                <MetricCard label="ROE" value={stock.roe} unit="%" tooltip="Return on Equity" />
                <MetricCard label="Debt to Equity" value={stock.debt_equity} tooltip="Debt to Equity Ratio" />
                <MetricCard label="Dividend Yield" value={stock.dividend_yield} unit="%" tooltip="Annual dividend per share divided by price" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sector' && (
          <div className="space-y-8">
            <SectorComparisonChart data={stock.sector_comparison} />
            
            <div className="card overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-tv-secondary bg-black/40 uppercase tracking-wider border-b border-white/5">
                  <tr>
                    <th className="px-6 py-5 font-semibold">Metric</th>
                    <th className="px-6 py-5 font-semibold">Value</th>
                    <th className="px-6 py-5 font-semibold">Sector Range</th>
                    <th className="px-6 py-5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {stock.sector_comparison.map((item, i) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={i} 
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-5 font-semibold text-tv-primary group-hover:text-accent-light transition-colors">{item.label}</td>
                      <td className="px-6 py-5 text-tv-primary font-medium">{item.value?.toFixed(2) || '-'}</td>
                      <td className="px-6 py-5 text-tv-secondary font-mono text-xs">{item.min} - {item.max}</td>
                      <td className="px-6 py-5">
                        <span className={`badge uppercase tracking-wider text-[10px] ${
                          item.status === 'good' ? 'bg-positive/10 text-positive border-positive/20' :
                          item.status === 'warning' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                          item.status === 'bad' ? 'bg-negative/10 text-negative border-negative/20' : 'bg-white/5 text-tv-secondary border-white/10'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <AIExplanation symbol={stock.symbol} stockData={stock} />
        )}
      </motion.div>
    </motion.div>
  );
}
