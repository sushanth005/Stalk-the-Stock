import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Mail, Lock, User, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isLoginTab) {
        await login(email, password);
      } else {
        await signup(email, password, username);
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (toLogin: boolean) => {
    setIsLoginTab(toLogin);
    setErrorMsg('');
    setEmail('');
    setPassword('');
    setUsername('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.4 }}
          className="card w-full max-w-md p-6 bg-tv-panel/90 border-accent-green/20 relative z-10 overflow-hidden shadow-2xl"
        >
          {/* Top glowing line decoration */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-blue via-accent-green to-accent-blue" />

          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-tv-secondary hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Title Header */}
          <div className="text-center mb-6">
            <img 
              src="/src/logo2.png" 
              alt="Stalk the Stock Logo" 
              className="h-14 w-auto mx-auto mb-3"
            />
            <h2 className="text-2xl font-bold text-tv-primary tracking-tight">
              {isLoginTab ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="text-xs text-tv-secondary mt-1">
              {isLoginTab ? 'Sign in to access your stock watchlists' : 'Start tracking and analyzing stocks today'}
            </p>
          </div>

          {/* Login vs Signup Tabs Toggle */}
          <div className="flex bg-tv-bg/50 rounded-lg p-1 mb-6 border border-tv-border/50">
            <button
              onClick={() => switchTab(true)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
                isLoginTab ? 'bg-accent-green text-white shadow-md' : 'text-tv-secondary hover:text-tv-primary'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => switchTab(false)}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all cursor-pointer ${
                !isLoginTab ? 'bg-accent-green text-white shadow-md' : 'text-tv-secondary hover:text-tv-primary'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Errors alert box */}
          {errorMsg && (
            <div className="mb-4 p-3.5 bg-negative/10 border border-negative/20 text-negative text-xs rounded-lg font-medium leading-relaxed">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Input (Only for sign up) */}
            {!isLoginTab && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-tv-secondary uppercase tracking-wider">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tv-muted" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full bg-tv-bg border border-tv-border focus:border-accent-green rounded-lg py-2.5 pl-10 pr-4 text-sm text-tv-primary outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-tv-secondary uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tv-muted" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-tv-bg border border-tv-border focus:border-accent-green rounded-lg py-2.5 pl-10 pr-4 text-sm text-tv-primary outline-none transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-tv-secondary uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tv-muted" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-tv-bg border border-tv-border focus:border-accent-green rounded-lg py-2.5 pl-10 pr-4 text-sm text-tv-primary outline-none transition-colors"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-accent-green/10 mt-6 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isLoginTab ? 'Logging In...' : 'Signing Up...'}</span>
                </>
              ) : (
                <>
                  <span>{isLoginTab ? 'Log In' : 'Sign Up'}</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
