import React, { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { SectorComparison } from '../../types';

interface SectorComparisonChartProps {
  data: SectorComparison[];
}

export default function SectorComparisonChart({ data }: SectorComparisonChartProps) {
  const [view, setView] = useState<'radar' | 'bar'>('radar');

  // Normalize data for radar chart (0-100 scale based on min/max)
  const radarData = data.map(item => {
    let normalized = 0;
    if (item.value !== null && item.max > item.min) {
      normalized = Math.max(0, Math.min(100, ((item.value - item.min) / (item.max - item.min)) * 100));
    }
    return {
      subject: item.label,
      A: normalized,
      fullMark: 100,
      originalValue: item.value,
      min: item.min,
      max: item.max,
      status: item.status
    };
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-tv-panel border border-tv-border p-3 rounded-lg shadow-lg">
          <p className="font-medium text-tv-primary mb-1">{data.subject}</p>
          <p className="text-sm text-tv-primary">Value: <span className="font-bold">{data.originalValue?.toFixed(2) || 'N/A'}</span></p>
          <p className="text-xs text-tv-secondary mt-1">Sector Range: {data.min} - {data.max}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-tv-primary">Sector Comparison</h3>
        <div className="flex bg-tv-border rounded-md p-1">
          <button 
            onClick={() => setView('radar')}
            className={`px-3 py-1 text-sm rounded ${view === 'radar' ? 'bg-tv-panel text-tv-primary shadow' : 'text-tv-secondary hover:text-tv-primary'}`}
          >
            Radar
          </button>
          <button 
            onClick={() => setView('bar')}
            className={`px-3 py-1 text-sm rounded ${view === 'bar' ? 'bg-tv-panel text-tv-primary shadow' : 'text-tv-secondary hover:text-tv-primary'}`}
          >
            Bar
          </button>
        </div>
      </div>

      <div className="h-[400px] w-full">
        {view === 'radar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#1e2433" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#787b86', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Stock" dataKey="A" stroke="#2962ff" fill="#2962ff" fillOpacity={0.4} />
              <RechartsTooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={radarData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2433" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={false} axisLine={{ stroke: '#1e2433' }} />
              <YAxis dataKey="subject" type="category" tick={{ fill: '#d1d4dc', fontSize: 12 }} width={100} axisLine={{ stroke: '#1e2433' }} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Bar dataKey="A" fill="#2962ff" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
