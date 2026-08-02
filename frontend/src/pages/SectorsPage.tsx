import React, { useEffect, useState } from 'react';
import { SectorBenchmark } from '../types';
import { getSectors } from '../lib/api';
import { Loader2, Layers } from 'lucide-react';
import Badge from '../components/UI/Badge';

export default function SectorsPage() {
  const [sectors, setSectors] = useState<SectorBenchmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSector, setActiveSector] = useState<string | null>(null);

  useEffect(() => {
    getSectors().then(data => {
      setSectors(data);
      if (data.length > 0) setActiveSector(data[0].sector);
    }).finally(() => setLoading(false));
  }, []);

  const uniqueSectors = Array.from(new Set(sectors.map(s => s.sector)));
  const activeSectorData = sectors.filter(s => s.sector === activeSector);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-tv-primary mb-2">Market Sectors</h1>
        <p className="text-tv-secondary">Understand industry benchmarks and standard ratio ranges.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-blue" /></div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-1/4 space-y-2">
            {uniqueSectors.map(sector => (
              <button
                key={sector}
                onClick={() => setActiveSector(sector)}
                className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
                  activeSector === sector ? 'bg-accent-blue text-white' : 'bg-tv-panel text-tv-primary hover:bg-tv-border'
                }`}
              >
                <span className="font-medium">{sector}</span>
                <Layers className="w-4 h-4 opacity-50" />
              </button>
            ))}
          </div>

          <div className="flex-1">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-tv-primary mb-6 border-b border-tv-border pb-4">{activeSector} Benchmarks</h2>
              
              <div className="space-y-6">
                {activeSectorData.map((benchmark, i) => (
                  <div key={i} className="bg-tv-bg/50 p-4 rounded-lg border border-tv-border">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-tv-primary">{benchmark.key_ratio}</h4>
                      <Badge variant="info">{benchmark.healthy_min} - {benchmark.healthy_max}</Badge>
                    </div>
                    <p className="text-sm text-tv-secondary mt-2">{benchmark.notes}</p>
                    
                    {/* Visual representation of range */}
                    <div className="mt-4 pt-4 border-t border-tv-border/50">
                      <div className="h-2 bg-tv-border rounded-full relative">
                        <div className="absolute top-0 bottom-0 left-1/4 right-1/4 bg-accent-blue/30 rounded-full" />
                        <div className="absolute -top-1 w-1 h-4 bg-tv-secondary left-1/4 rounded-full" />
                        <div className="absolute -top-1 w-1 h-4 bg-tv-secondary right-1/4 rounded-full" />
                      </div>
                      <div className="flex justify-between text-xs text-tv-muted mt-1">
                        <span>Low</span>
                        <span>Healthy Range</span>
                        <span>High</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
