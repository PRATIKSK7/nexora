import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string, description?: string) => void;
  success: (message: string, description?: string) => void;
  error: (message: string, description?: string) => void;
  warning: (message: string, description?: string) => void;
  info: (message: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((type: ToastType, message: string, description?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message, description }]);
    setTimeout(() => removeToast(id), 6000);
  }, [removeToast]);

  const success = useCallback((msg: string, desc?: string) => showToast('success', msg, desc), [showToast]);
  const error = useCallback((msg: string, desc?: string) => showToast('error', msg, desc), [showToast]);
  const warning = useCallback((msg: string, desc?: string) => showToast('warning', msg, desc), [showToast]);
  const info = useCallback((msg: string, desc?: string) => showToast('info', msg, desc), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning, info }}>
      {children}
      <div className="fixed z-[100] flex flex-col gap-3 pointer-events-none w-auto max-w-[420px] left-4 right-4 sm:left-auto sm:right-[24px] top-4 sm:top-[90px] box-border">
        {toasts.map(toast => (
          <div key={toast.id} className="pointer-events-auto overflow-hidden bg-[rgba(8,16,35,0.92)] backdrop-blur-xl rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 transform transition-all duration-300 ease-out translate-y-0 opacity-100" style={{ overflowWrap: 'anywhere' }}>
            <div className="p-4 flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {toast.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-400" />}
                {toast.type === 'error' && <XCircle className="h-5 w-5 text-rose-400" />}
                {toast.type === 'warning' && <AlertTriangle className="h-5 w-5 text-amber-400" />}
                {toast.type === 'info' && <Info className="h-5 w-5 text-indigo-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white">{toast.message}</p>
                {toast.description && <p className="mt-1 text-xs text-slate-300 whitespace-pre-line leading-relaxed">{toast.description}</p>}
              </div>
              <div className="flex-shrink-0 flex ml-2">
                <button onClick={() => removeToast(toast.id)} className="rounded-md text-slate-500 hover:text-slate-300 focus:outline-none transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            {/* Status-colored bottom line */}
            <div className={`h-1 w-full ${
              toast.type === 'success' ? 'bg-emerald-500/50' : 
              toast.type === 'error' ? 'bg-rose-500/50' : 
              toast.type === 'warning' ? 'bg-amber-500/50' : 
              'bg-indigo-500/50'
            }`} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
