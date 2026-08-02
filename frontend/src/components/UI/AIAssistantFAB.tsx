import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles, Loader2, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { sendChatMessage } from '../../lib/api';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
}

export default function AIAssistantFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'assistant', text: "Hi there! I'm your AI financial analyst. Ask me anything about Indian markets." }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "Should I buy TCS?",
    "Compare SBI vs ICICI",
    "Explain PE Ratio"
  ];

  // Auto scroll to bottom when messages list updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setMessage('');
    setLoading(true);

    try {
      const reply = await sendChatMessage(textToSend, messages);
      setMessages(prev => [...prev, { sender: 'assistant', text: reply }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { sender: 'assistant', text: 'Sorry, I failed to get a response. Please check your network or try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      { sender: 'assistant', text: "Hi there! I'm your AI financial analyst. Ask me anything about Indian markets." }
    ]);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={isFullScreen ? { opacity: 0, scale: 0.95 } : { opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
            className={`fixed glass-panel flex flex-col shadow-[0_8px_32px_rgba(57,181,73,0.2)] z-50 overflow-hidden rounded-2xl transition-all duration-300 ${
              isFullScreen
                ? 'inset-4 sm:inset-10'
                : 'bottom-24 right-6 w-80 sm:w-96 h-[550px]'
            }`}
          >
            {/* Header */}
            <div className="bg-tv-panel/80 p-4 border-b border-accent-green/15 flex justify-between items-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-accent-green/15 to-transparent pointer-events-none" />
              <div className="flex items-center gap-2 z-10">
                <Sparkles className="w-5 h-5 text-accent-green" />
                <h3 className="font-semibold text-tv-primary">AI Assistant</h3>
              </div>
              <div className="flex items-center gap-3.5 z-10">
                {/* Clear Chat Button */}
                <button 
                  onClick={handleClearChat}
                  className="text-tv-secondary hover:text-negative transition-colors p-1"
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                {/* Full Screen Toggle Button */}
                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="text-tv-secondary hover:text-tv-primary transition-colors p-1"
                  title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                {/* Close Button */}
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-tv-secondary hover:text-tv-primary transition-colors p-1"
                  title="Close assistant"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 p-4 overflow-y-auto flex flex-col space-y-4 bg-tv-panel/30">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`rounded-xl p-3 max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'self-end bg-accent-green text-white border border-accent-green/30 rounded-tr-none'
                      : 'self-start bg-white/5 text-tv-primary border border-white/10 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              
              {loading && (
                <div className="self-start rounded-xl rounded-tl-none p-3 max-w-[85%] bg-white/5 border border-white/10 text-sm flex items-center gap-2 text-tv-secondary">
                  <Loader2 className="w-4 h-4 animate-spin text-accent-green" />
                  Thinking...
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 flex flex-wrap gap-2 bg-tv-panel/40 border-t border-accent-green/10">
                {suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSendMessage(s)}
                    className="text-xs bg-accent-green/10 text-accent-green border border-accent-green/20 rounded-full px-3 py-1.5 hover:bg-accent-green/20 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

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
                    if (e.key === 'Enter') handleSendMessage(message);
                  }}
                  disabled={loading}
                />
                <button 
                  onClick={() => handleSendMessage(message)}
                  disabled={loading || !message.trim()}
                  className="absolute right-1 w-8 h-8 flex items-center justify-center rounded-full text-white transition-colors disabled:opacity-50" 
                  style={{ background: 'linear-gradient(135deg, #39B549, #1A7A27)' }}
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
