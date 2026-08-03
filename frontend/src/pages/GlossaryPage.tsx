import React, { useEffect, useState } from 'react';
import { GlossaryTerm } from '../types';
import { getGlossary } from '../lib/api';
import { Search, Loader2, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../components/UI/BackButton';

export default function GlossaryPage() {
  const [terms, setTerms] = useState<GlossaryTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  useEffect(() => {
    getGlossary().then(setTerms).finally(() => setLoading(false));
  }, []);

  const filteredTerms = terms.filter(t => 
    t.term.toLowerCase().includes(query.toLowerCase()) || 
    t.short_explanation.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <BackButton />
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-tv-panel border border-tv-border mb-4">
          <BookOpen className="w-8 h-8 text-accent-blue" />
        </div>
        <h1 className="text-3xl font-bold text-tv-primary mb-2">Financial Glossary</h1>
        <p className="text-tv-secondary max-w-lg mx-auto">
          Understand complex financial jargon with plain-English AI explanations and practical examples.
        </p>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-tv-secondary w-5 h-5" />
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a term (e.g., P/E Ratio, EBITDA)..."
          className="w-full bg-tv-panel border border-tv-border rounded-xl py-4 pl-12 pr-4 text-tv-primary focus:border-accent-blue outline-none transition-colors shadow-panel"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-blue" /></div>
      ) : (
        <div className="space-y-4">
          {filteredTerms.map(term => (
            <motion.div 
              key={term.term}
              layout
              className="card overflow-hidden"
            >
              <button 
                onClick={() => setExpandedTerm(expandedTerm === term.term ? null : term.term)}
                className="w-full text-left p-5 flex justify-between items-center hover:bg-tv-bg/50 transition-colors"
              >
                <span className="font-semibold text-lg text-tv-primary">{term.term}</span>
                <span className="text-accent-blue text-sm">{expandedTerm === term.term ? 'Hide' : 'Expand'}</span>
              </button>
              
              <AnimatePresence>
                {expandedTerm === term.term && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-tv-border px-5 py-4 bg-tv-bg/30"
                  >
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold text-tv-secondary uppercase tracking-wider mb-1">Simple Explanation</h4>
                        <p className="text-tv-primary">{term.short_explanation}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-tv-secondary uppercase tracking-wider mb-1">Deep Dive</h4>
                        <p className="text-tv-primary text-sm leading-relaxed">{term.full_explanation}</p>
                      </div>
                      <div className="bg-tv-panel border border-tv-border rounded p-3">
                        <h4 className="text-xs font-semibold text-accent-blue uppercase tracking-wider mb-1">Example</h4>
                        <p className="text-sm italic text-tv-secondary">{term.example}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
          {filteredTerms.length === 0 && (
            <div className="text-center py-10 text-tv-secondary">No terms found matching "{query}"</div>
          )}
        </div>
      )}
    </div>
  );
}
