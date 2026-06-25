import React from 'react';
import { Files, Clock, Play, CheckCircle2 } from 'lucide-react';

const DashboardStats = ({ stats }) => {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats || {};

  const statCards = [
    {
      label: 'Total Projects',
      value: total,
      icon: <Files className="w-5 h-5" />,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30'
    },
    {
      label: 'Pending',
      value: pending,
      icon: <Clock className="w-5 h-5" />,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30'
    },
    {
      label: 'In Progress',
      value: inProgress,
      icon: <Play className="w-5 h-5" />,
      color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/20 border-sky-100 dark:border-sky-900/30'
    },
    {
      label: 'Completed',
      value: completed,
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full animate-fade-in">
      {statCards.map((card, idx) => (
        <div 
          key={idx} 
          className="flex items-center justify-between p-4 sm:p-5 rounded-2xl border glass-panel shadow-sm transition-all hover:scale-[1.01] hover:shadow-md"
        >
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              {card.label}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {card.value}
            </span>
          </div>
          <div className={`p-3 rounded-xl border flex items-center justify-center ${card.color}`}>
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
