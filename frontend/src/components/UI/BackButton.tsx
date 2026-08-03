import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackButton() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-tv-secondary hover:text-tv-primary bg-tv-panel/50 hover:bg-tv-border/50 border border-tv-border/40 rounded-lg transition-all duration-200 mb-6 group cursor-pointer"
    >
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
      <span>Back</span>
    </button>
  );
}
