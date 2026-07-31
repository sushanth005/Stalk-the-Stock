import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';

export default function AIAssistantFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const suggestions = [
    "Should I buy TCS?",
    "Compare SBI vs ICICI",
    "Explain PE Ratio"
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 glass-panel flex flex-col shadow-[0_8px_32px_rgba(57,181,73,0.2)] z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-tv-panel/80 p-4 border-b border-accent-green/15 flex justify-between items-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-accent-green/15 to-transparent pointer-events-none" />
              <div className="flex items-center gap-2 z-10">
                <Sparkles className="w-5 h-5 text-accent-green" />
                <h3 className="font-semibold text-tv-primary">AI Assistant</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-tv-secondary hover:text-tv-primary transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area (Mock) */}
            <div className="flex-1 p-4 h-64 overflow-y-auto flex flex-col justify-end space-y-4">
              <div className="rounded-xl rounded-tl-none p-3 max-w-[85%] self-start" style={{background:'rgba(57,181,73,0.07)', border:'1px solid rgba(57,181,73,0.15)'}}>
                <p className="text-sm text-tv-primary">Hi there! I'm your AI financial analyst. Ask me anything about Indian markets.</p>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-4">
                {suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => setMessage(s)}
                    className="text-xs bg-accent-green/10 text-accent-green border border-accent-green/20 rounded-full px-3 py-1.5 hover:bg-accent-green/20 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-accent-green/15 bg-tv-bg/40">
              <div className="relative flex items-center">
                <input 
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full bg-tv-bg border border-accent-green/25 rounded-full py-2 pl-4 pr-10 text-sm text-tv-primary placeholder-tv-secondary focus:outline-none focus:border-accent-green/50 transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setMessage('');
                  }}
                />
                <button 
                  onClick={() => setMessage('')}
                  className="absolute right-1 w-8 h-8 flex items-center justify-center rounded-full text-white transition-colors" style={{ background: 'linear-gradient(135deg, #39B549, #1A7A27)' }}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(57,181,73,0.4)] z-50 text-white transition-colors" style={{ background: 'linear-gradient(135deg, #39B549, #1A7A27)' }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </motion.button>
    </>
  );
}
