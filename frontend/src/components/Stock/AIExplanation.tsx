import React, { useEffect, useState } from 'react';
import { Stock } from '../../types';
import { useStockExplanation } from '../../hooks/useStock';
import { Sparkles, RefreshCw, AlertTriangle, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

interface AIExplanationProps {
  symbol: string;
  stockData: Stock;
}

export default function AIExplanation({ symbol, stockData }: AIExplanationProps) {
  const { explanation, loading, error, fetchExplanation } = useStockExplanation(symbol);
  const [hasRequested, setHasRequested] = useState(false);

  useEffect(() => {
    // Optionally auto-fetch if we want, but manual trigger is better for API costs
  }, []);

  const handleExplain = (force = false) => {
    setHasRequested(true);
    fetchExplanation(force);
  };

  if (!hasRequested && !explanation) {
    return (
      <div className="card p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="w-16 h-16 bg-accent-blue/10 rounded-full flex items-center justify-center mb-4 relative z-10">
          <Sparkles className="w-8 h-8 text-accent-blue" />
        </div>
        <h3 className="text-xl font-bold text-tv-primary mb-2 relative z-10">AI Stock Analysis</h3>
        <p className="text-tv-secondary max-w-md mb-6 relative z-10">
          Get a plain-English explanation of {stockData.name}'s financial health, sector position, and key ratios powered by Groq AI.
        </p>
        <button 
          onClick={() => handleExplain(false)}
          className="btn-primary relative z-10 shadow-lg shadow-accent-blue/20"
        >
          <Cpu className="w-4 h-4" />
          Explain this stock
        </button>
      </div>
    );
  }

  return (
    <div className="card p-6 relative">
      <div className="flex justify-between items-center mb-6 border-b border-tv-border pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent-blue" />
          <h3 className="text-lg font-semibold text-tv-primary">AI Analysis</h3>
          <span className="badge bg-tv-border text-xs ml-2">Powered by Groq</span>
        </div>
        <button 
          onClick={() => handleExplain(true)}
          disabled={loading}
          className="text-tv-secondary hover:text-tv-primary transition-colors p-1 disabled:opacity-50"
          title="Regenerate explanation"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-accent-blue' : ''}`} />
        </button>
      </div>

      <div className="prose prose-invert max-w-none">
        {loading ? (
          <div className="flex items-center gap-1 text-tv-secondary py-4">
            <span className="w-2 h-2 rounded-full bg-accent-blue animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-accent-blue animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-accent-blue animate-bounce" style={{ animationDelay: '300ms' }} />
            <span className="ml-2">Analyzing financial data...</span>
          </div>
        ) : error ? (
          <div className="p-4 bg-negative/10 border border-negative/20 rounded-md text-negative flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-tv-primary leading-relaxed whitespace-pre-wrap"
          >
            {explanation}
          </motion.div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-tv-border flex items-center justify-between text-xs text-tv-muted">
        <p className="flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          AI can make mistakes. Always verify with official sources.
        </p>
        {explanation && !loading && <span>{explanation.length} chars</span>}
      </div>
    </div>
  );
}
