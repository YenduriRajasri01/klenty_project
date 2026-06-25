import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ toast, onClose }) => {
  const { type, message, id } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, 4500); // Close automatically after 4.5 seconds
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const typeConfig = {
    success: {
      bg: 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-200/50 dark:border-emerald-800/40',
      text: 'text-emerald-900 dark:text-emerald-200',
      icon: <CheckCircle className="w-5 h-5 text-emerald-500" />
    },
    error: {
      bg: 'bg-rose-50/90 dark:bg-rose-950/30 border-rose-200/50 dark:border-rose-800/40',
      text: 'text-rose-900 dark:text-rose-200',
      icon: <AlertCircle className="w-5 h-5 text-rose-500" />
    },
    warning: {
      bg: 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200/50 dark:border-amber-800/40',
      text: 'text-amber-900 dark:text-amber-200',
      icon: <AlertTriangle className="w-5 h-5 text-amber-500" />
    },
    info: {
      bg: 'bg-indigo-50/90 dark:bg-indigo-950/30 border-indigo-200/50 dark:border-indigo-800/40',
      text: 'text-indigo-900 dark:text-indigo-200',
      icon: <Info className="w-5 h-5 text-indigo-500" />
    }
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border glass-panel shadow-xl ${config.bg} ${config.text} max-w-sm w-80 animate-slide-up`}>
      <div className="flex-shrink-0 mt-0.5">{config.icon}</div>
      <div className="flex-1 text-sm font-medium leading-5 pr-1">{message}</div>
      <button 
        onClick={() => onClose(id)} 
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-0.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, onClose }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onClose={onClose} />
        </div>
      ))}
    </div>
  );
};

export default Toast;
