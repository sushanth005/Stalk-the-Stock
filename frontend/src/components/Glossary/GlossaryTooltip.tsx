import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getGlossary } from '../../lib/api';
import { GlossaryTerm } from '../../types';
import { Link } from 'react-router-dom';

// Simple cache for glossary to avoid repeated fetches
let glossaryCache: GlossaryTerm[] | null = null;

interface GlossaryTooltipProps {
  term: string;
  children: React.ReactNode;
}

export default function GlossaryTooltip({ term, children }: GlossaryTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [termData, setTermData] = useState<GlossaryTerm | null>(null);

  const handleMouseEnter = async () => {
    setIsVisible(true);
    if (!termData) {
      if (!glossaryCache) {
        try {
          glossaryCache = await getGlossary();
        } catch (e) {
          console.error('Failed to load glossary', e);
          return;
        }
      }
      const found = glossaryCache?.find(t => t.term.toLowerCase() === term.toLowerCase());
      if (found) setTermData(found);
    }
  };

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && termData && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-tv-panel/95 backdrop-blur border border-tv-border shadow-xl rounded-lg pointer-events-none"
          >
            <h4 className="font-bold text-tv-primary text-sm mb-1">{termData.term}</h4>
            <p className="text-xs text-tv-primary mb-2 line-clamp-3">{termData.short_explanation}</p>
            <div className="text-[10px] text-accent-blue font-medium flex items-center justify-end">
              Press to view full glossary
            </div>
            {/* Tooltip Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-tv-border" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
