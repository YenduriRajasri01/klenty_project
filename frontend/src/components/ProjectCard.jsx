import React from 'react';
import { Calendar, User, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProjectCard = ({ project, onEdit, onDelete, onViewDetails }) => {
  const { user } = useAuth();
  const { _id, title, description, studentName, status, dueDate, technologies } = project;

  const isAdmin = user?.role === 'Admin';

  const statusConfig = {
    'Completed': 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30',
    'In Progress': 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/30',
    'Pending': 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/30'
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateStr).toLocaleDateString(undefined, options);
    } catch {
      return dateStr;
    }
  };

  // Check if date is overdue
  const isOverdue = () => {
    if (status === 'Completed' || !dueDate) return false;
    return new Date(dueDate) < new Date().setHours(0,0,0,0);
  };

  return (
    <div 
      onClick={(e) => {
        if (e.target.closest('button')) return;
        onViewDetails(project);
      }}
      className="flex flex-col justify-between p-5 rounded-2xl border glass-panel shadow-sm hover:shadow-md transition-all hover:scale-[1.01] flex-1 min-w-[280px] cursor-pointer hover:border-indigo-500/50 dark:hover:border-indigo-400/40"
    >
      <div>
        {/* Header - Status & Overdue Badge */}
        <div className="flex justify-between items-center gap-2 mb-3">
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusConfig[status] || statusConfig.Pending}`}>
            {status}
          </span>
          {isOverdue() && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full border bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/40 animate-pulse">
              Overdue
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-800 dark:text-white line-clamp-1 mb-2">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-3 leading-relaxed">
          {description}
        </p>

        {/* Technologies */}
        {technologies && technologies.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {technologies.slice(0, 3).map((tech, idx) => (
              <span 
                key={idx} 
                className="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 border border-slate-200/50 dark:border-slate-800/40"
              >
                {tech}
              </span>
            ))}
            {technologies.length > 3 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold text-slate-450 dark:text-slate-500">
                +{technologies.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/40">
        <div className="flex flex-col gap-2 mb-4 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400" />
            <span className="line-clamp-1 text-slate-700 dark:text-slate-300">{studentName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className={`w-4 h-4 ${isOverdue() ? 'text-rose-500' : 'text-slate-400'}`} />
            <span className={isOverdue() ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''}>
              Due {formatDate(dueDate)}
            </span>
          </div>
        </div>

        {/* Action Buttons: Only show for Admin role */}
        {isAdmin && (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(project)}
              className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-100 dark:border-slate-800/50 cursor-pointer"
              aria-label="Edit project"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(_id)}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-100 dark:border-slate-800/50 cursor-pointer"
              aria-label="Delete project"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
