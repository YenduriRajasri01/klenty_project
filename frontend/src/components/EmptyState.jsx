import React from 'react';
import { FolderOpen } from 'lucide-react';

const EmptyState = ({ onClearFilters, hasActiveFilters }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 glass-panel rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900/60 text-slate-400 dark:text-slate-500 mb-4 animate-pulse">
        <FolderOpen className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-1">
        No Projects Found
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
        {hasActiveFilters 
          ? "We couldn't find any mini projects matching your active search filters or status tags."
          : "Get started by adding your first student mini project to the portal."}
      </p>
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-xl transition-all"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
};

export default EmptyState;
