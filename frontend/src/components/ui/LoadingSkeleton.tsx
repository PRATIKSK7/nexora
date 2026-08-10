import React from 'react';

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="animate-pulse space-y-4 py-4">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex space-x-4">
          <div className="rounded-full bg-slate-700/50 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-slate-700/50 rounded w-3/4"></div>
            <div className="h-4 bg-slate-700/50 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );
};
