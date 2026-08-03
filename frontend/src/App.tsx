import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import HomePage from './pages/HomePage';
import StockPage from './pages/StockPage';
import ComparePage from './pages/ComparePage';
import FundsPage from './pages/FundsPage';
import SectorsPage from './pages/SectorsPage';
import GlossaryPage from './pages/GlossaryPage';
import WatchlistPage from './pages/WatchlistPage';
import { AnimatePresence } from 'framer-motion';
import AnimatedBackground from './components/UI/AnimatedBackground';
import MouseSpotlight from './components/UI/MouseSpotlight';
import MarketTicker from './components/Layout/MarketTicker';
import AIAssistantFAB from './components/UI/AIAssistantFAB';
import IntroOverlay from './components/UI/IntroOverlay';

import Footer from './components/Layout/Footer';

function App() {
  return (
    <div className="min-h-screen bg-transparent text-tv-primary flex flex-col relative">
      <IntroOverlay />
      <AnimatedBackground />
      <MouseSpotlight />
      
      <Navbar />
      <MarketTicker />
      
      <div className="flex flex-1 z-10">
        <Sidebar />
        <div className="flex flex-col flex-1 relative min-w-0">
          <main className="flex-1 pb-20">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/stock/:symbol" element={<StockPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/funds" element={<FundsPage />} />
                <Route path="/sectors" element={<SectorsPage />} />
                <Route path="/glossary" element={<GlossaryPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
              </Routes>
            </AnimatePresence>
          </main>
          <Footer />
        </div>
      </div>
      
      <AIAssistantFAB />
    </div>
  );
}

export default App;
