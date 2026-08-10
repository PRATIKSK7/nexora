import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '' }) => {
  const variants = {
    success: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.1)]',
    warning: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]',
    danger: 'bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.1)]',
    info: 'bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.1)]',
    primary: 'bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.1)]',
    neutral: 'bg-slate-500/10 text-slate-300 ring-1 ring-slate-500/30',
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
