import React from 'react';
import GlossaryTooltip from '../Glossary/GlossaryTooltip';
import { Info } from 'lucide-react';
import CountUp from 'react-countup';

interface MetricCardProps {
  label: string;
  value: string | number | null;
  min?: number;
  max?: number;
  status?: 'good' | 'warning' | 'bad' | 'neutral';
  unit?: string;
  tooltip?: string;
  trend?: 'up' | 'down' | 'flat';
  loading?: boolean;
}

export default function MetricCard({ label, value, min, max, status, unit, tooltip, trend, loading }: MetricCardProps) {
  if (loading) {
    return <div className="card h-24 skeleton rounded-lg"></div>;
  }

  const statusColors = {
    good: 'text-positive drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]',
    warning: 'text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]',
    bad: 'text-negative drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]',
    neutral: 'text-tv-primary'
  };

  const statusBg = {
    good: 'bg-positive shadow-[0_0_10px_rgba(34,197,94,0.5)]',
    warning: 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]',
    bad: 'bg-negative shadow-[0_0_10px_rgba(239,68,68,0.5)]',
    neutral: 'bg-tv-secondary'
  };
  
  let percentage = 0;
  if (typeof value === 'number' && min !== undefined && max !== undefined && max > min) {
    percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  }

  return (
    <div className="card p-5 group flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-tv-secondary font-medium tracking-wide">{label}</span>
          {tooltip && (
            <GlossaryTooltip term={tooltip}>
              <Info className="w-3.5 h-3.5 text-tv-muted cursor-help group-hover:text-accent-light transition-colors" />
            </GlossaryTooltip>
          )}
        </div>
      </div>
      
      <div className={`text-3xl font-bold mb-4 tracking-tight ${status ? statusColors[status] : 'text-tv-primary'}`}>
        {value === null || value === undefined ? (
          '-'
        ) : typeof value === 'number' ? (
          <CountUp end={value} decimals={value % 1 !== 0 ? 2 : 0} duration={1.5} suffix={unit || ''} separator="," />
        ) : (
          `${value}${unit || ''}`
        )}
      </div>

      {min !== undefined && max !== undefined && (
        <div className="mt-auto pt-2 border-t border-white/5 relative z-10">
          <div className="flex justify-between text-[10px] text-tv-secondary font-medium mb-2 uppercase tracking-widest">
            <span>{min}{unit}</span>
            <span>{max}{unit}</span>
          </div>
          <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden relative shadow-inner">
            <div 
              className={`absolute top-0 bottom-0 left-0 ${status ? statusBg[status] : 'bg-accent-blue shadow-[0_0_10px_rgba(59,130,246,0.5)]'} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
