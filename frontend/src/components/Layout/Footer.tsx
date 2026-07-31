import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-accent-green/15 bg-tv-bg/90 backdrop-blur-md mt-auto py-6 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-tv-primary font-bold text-lg tracking-tight">
            Stalk the <span className="text-accent-green">Stock</span>
          </div>
          <div className="text-tv-secondary text-sm">
            &copy; {new Date().getFullYear()} Stalk the Stock. Smart Market Analysis.
          </div>
          <div className="flex gap-4 text-sm text-tv-secondary">
            <a href="#" className="hover:text-accent-green transition-colors">Privacy</a>
            <a href="#" className="hover:text-accent-green transition-colors">Terms</a>
            <a href="#" className="hover:text-accent-green transition-colors">Disclaimer</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
