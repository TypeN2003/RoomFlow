import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useMockData } from '../../hooks/useMockData';
import { ToastType } from '../../types';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useMockData();

  if (toasts.length === 0) return null;

  const getToastIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
      case 'info':
        return <Info className="w-5 h-5 text-blue-500 shrink-0" />;
    }
  };

  const getToastClasses = (type: ToastType) => {
    switch (type) {
      case 'success':
        return 'border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900 shadow-emerald-500/10';
      case 'error':
        return 'border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 shadow-rose-500/10';
      case 'warning':
        return 'border-amber-200 dark:border-amber-900 bg-white dark:bg-slate-900 shadow-amber-500/10';
      case 'info':
        return 'border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 shadow-blue-500/10';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg transition-all animate-in slide-in-from-bottom-3 duration-200 ${getToastClasses(
            toast.type
          )}`}
        >
          {getToastIcon(toast.type)}
          <div className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200 leading-snug">
            {toast.message}
          </div>
          <button
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
