import React from 'react';

export function CardSkeleton() {
  return <div className="card h-32 skeleton rounded-2xl" />;
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center space-x-4 py-3 border-b border-white/5 px-4">
      <div className="h-4 w-1/4 skeleton rounded" />
      <div className="h-4 w-1/4 skeleton rounded" />
      <div className="h-4 w-1/4 skeleton rounded" />
      <div className="h-4 w-1/4 skeleton rounded" />
    </div>
  );
}

export function StockPageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="card p-6 skeleton h-48 rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="card p-6 skeleton h-96 rounded-2xl" />
    </div>
  );
}
