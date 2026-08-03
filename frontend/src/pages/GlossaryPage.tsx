import React, { useEffect, useState } from 'react';
import { GlossaryTerm } from '../types';
import { getGlossary, explainGlossary } from '../lib/api';
import { Search, Loader2, BookOpen, Sparkles, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../components/UI/BackButton';

export default function GlossaryPage() {
  const [terms, setTerms] = useState<GlossaryTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  
  // AI dynamic explaining states
  const [explaining, setExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');

  useEffect(() => {
    getGlossary().then(setTerms).finally(() => setLoading(false));
  }, []);

  const filteredTerms = terms.filter(t => 
    t.term.toLowerCase().includes(query.toLowerCase()) || 
    t.short_explanation.toLowerCase().includes(query.toLowerCase())
  );

  const handleAskAI = async () => {
    if (!query.trim()) return;
    setExplaining(true);
    setExplainError('');
    const targetTerm = query.trim();

    try {
      const result = await explainGlossary(targetTerm);
      
      // Append the term to list, sort alphabetically
      setTerms(prev => {
        const updated = [...prev, result];
        return updated.sort((a, b) => a.term.localeCompare(b.term));
      });

      // Expand the new term
      setExpandedTerm(result.term);
      // Clear query to reveal the updated terms list
      setQuery('');
    } catch (err: any) {
      console.error(err);
      setExplainError(err.message || 'Failed to explain term');
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 animate-fade-in">
      <BackButton />
      
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-tv-panel border border-tv-border/30 mb-4 shadow-glow-sm">
          <BookOpen className="w-8 h-8 text-accent-green animate-pulse" />
        </div>
        <h1 className="text-3xl font-extrabold text-tv-primary mb-2 tracking-tight">Financial Glossary</h1>
        <p className="text-tv-secondary max-w-lg mx-auto text-sm">
          Understand complex financial jargon with plain-English AI explanations and practical examples.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="relative mb-8 z-20">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-tv-secondary w-5 h-5" />
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a term (e.g., P/E Ratio, EBITDA, or type any custom term to Ask AI)..."
          className="w-full bg-tv-panel border border-tv-border/20 rounded-xl py-4 pl-12 pr-4 text-tv-primary focus:border-accent-green focus:ring-1 focus:ring-accent-green outline-none transition-all shadow-panel text-sm font-medium"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
      ) : (
        <div className="space-y-4 relative z-10">
          
          {/* Dynamic AI Explaining Card */}
          <AnimatePresence>
            {explaining && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="card p-6 bg-gradient-to-br from-tv-panel/90 to-tv-panel/50 border-accent-green/30 flex flex-col items-center justify-center text-center shadow-lg"
              >
                <Loader2 className="w-8 h-8 animate-spin text-accent-green mb-3" />
                <h4 className="font-bold text-tv-primary text-base">Asking Groq AI...</h4>
                <p className="text-xs text-tv-secondary mt-1">Analyzing financial definitions and examples for "{query}"</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Regular Glossary Terms List */}
          {filteredTerms.map(term => (
            <motion.div 
              key={term.term}
              layout
              className="card overflow-hidden bg-tv-panel/85 border border-tv-border/20"
            >
              <button 
                onClick={() => setExpandedTerm(expandedTerm === term.term ? null : term.term)}
                className="w-full text-left p-5 flex justify-between items-center hover:bg-tv-bg/50 transition-colors cursor-pointer"
              >
                <span className="font-bold text-base text-tv-primary group-hover:text-accent-green transition-colors">{term.term}</span>
                <span className="text-accent-green text-xs font-bold uppercase tracking-wider">
                  {expandedTerm === term.term ? 'Hide' : 'Expand'}
                </span>
              </button>
              
              <AnimatePresence>
                {expandedTerm === term.term && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-tv-border/20 px-5 py-5 bg-tv-bg/40 font-sans"
                  >
                    <div className="space-y-5">
                      <div>
                        <h4 className="text-[10px] font-bold text-tv-secondary uppercase tracking-widest mb-1.5 flex items-center gap-1">
                          <Brain className="w-3.5 h-3.5 text-accent-green" />
                          Simple Explanation
                        </h4>
                        <p className="text-tv-primary text-sm leading-relaxed font-medium">{term.short_explanation}</p>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-tv-secondary uppercase tracking-widest mb-1.5">Deep Dive Details</h4>
                        <p className="text-tv-primary text-sm leading-relaxed">{term.full_explanation}</p>
                      </div>
                      <div className="bg-tv-panel/90 border border-accent-green/20 rounded-xl p-4 shadow-sm relative overflow-hidden">
                        <div className="absolute -right-10 -bottom-10 w-24 h-24 bg-accent-green/5 blur-2xl rounded-full" />
                        <h4 className="text-[10px] font-bold text-accent-green uppercase tracking-widest mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          Practical Example
                        </h4>
                        <p className="text-xs italic text-tv-secondary font-medium leading-relaxed relative z-10">{term.example}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}

          {/* AI fallback state when term is not found */}
          {filteredTerms.length === 0 && !explaining && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-tv-panel/90 to-tv-panel/50 border border-dashed border-tv-border/30 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-accent-green/5 to-transparent opacity-50" />
              <div className="w-12 h-12 rounded-full bg-accent-green/10 flex items-center justify-center mb-4 relative z-10 border border-accent-green/20">
                <Sparkles className="w-6 h-6 text-accent-green animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-tv-primary mb-2 relative z-10">Term Not Found</h3>
              <p className="text-xs text-tv-secondary max-w-sm mb-6 relative z-10 leading-relaxed">
                "{query}" is not registered locally. Would you like Groq AI to explain it and add it to the glossary?
              </p>
              
              {explainError && (
                <div className="mb-4 text-xs text-negative font-medium max-w-md bg-negative/5 p-2 rounded-lg border border-negative/10">
                  {explainError}
                </div>
              )}

              <button
                onClick={handleAskAI}
                className="btn-primary py-2.5 px-6 flex items-center gap-2 shadow-lg shadow-accent-green/15 relative z-10 cursor-pointer text-xs uppercase tracking-wider font-bold"
              >
                <Brain className="w-4 h-4" />
                <span>Ask AI to Explain</span>
              </button>
            </motion.div>
          )}

        </div>
      )}
    </div>
  );
}
