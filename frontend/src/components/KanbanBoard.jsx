import React, { useState } from 'react';
import { Calendar, User, ArrowRight, ArrowLeft, Edit2, Trash2, ShieldAlert } from 'lucide-react';

const KanbanBoard = ({ projects, userRole, onUpdateStatus, onEdit, onDelete, onViewDetails }) => {
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [activeDragId, setActiveDragId] = useState(null);
  const columns = [
    { id: 'Pending', title: 'Pending Tasks', color: 'border-t-amber-500 bg-amber-50/5 dark:bg-amber-950/5', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
    { id: 'In Progress', title: 'In Progress', color: 'border-t-sky-500 bg-sky-50/5 dark:bg-sky-950/5', badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' },
    { id: 'Completed', title: 'Completed', color: 'border-t-emerald-500 bg-emerald-50/5 dark:bg-emerald-950/5', badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' }
  ];

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const options = { month: 'short', day: 'numeric' };
      return new Date(dateStr).toLocaleDateString(undefined, options);
    } catch {
      return dateStr;
    }
  };

  const isOverdue = (project) => {
    if (project.status === 'Completed' || !project.dueDate) return false;
    return new Date(project.dueDate) < new Date().setHours(0,0,0,0);
  };

  const isAdmin = userRole === 'Admin';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full animate-fade-in items-start">
      {columns.map(col => {
        const colProjects = projects.filter(p => p.status === col.id);

        return (
          <div 
            key={col.id}
            onDragOver={(e) => { if (isAdmin) e.preventDefault(); }}
            onDragEnter={() => { if (isAdmin) setDragOverColumn(col.id); }}
            onDragLeave={() => { if (isAdmin && dragOverColumn === col.id) setDragOverColumn(null); }}
            onDrop={(e) => {
              if (!isAdmin) return;
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain');
              if (id) {
                onUpdateStatus(id, col.id);
              }
              setDragOverColumn(null);
            }}
            className={`flex flex-col rounded-2xl border min-h-[500px] border-t-4 transition-all duration-200 ${
              dragOverColumn === col.id
                ? 'border-dashed border-indigo-500 dark:border-indigo-400 bg-indigo-50/10 dark:bg-indigo-950/20 scale-[1.01] shadow-lg shadow-indigo-500/10'
                : 'border-slate-200 dark:border-slate-800 glass-panel shadow-sm'
            } ${col.color}`}
          >
            
            {/* Column Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200/60 dark:border-slate-800/40">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                {col.title}
              </h3>
              <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${col.badge}`}>
                {colProjects.length}
              </span>
            </div>

            {/* Column Cards */}
            <div className="flex flex-col gap-3 p-4 overflow-y-auto max-h-[600px]">
              {colProjects.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  No projects in this stage
                </div>
              ) : (
                colProjects.map(project => (
                  <div 
                    key={project._id} 
                    draggable={isAdmin}
                    onDragStart={(e) => {
                      if (!isAdmin) return;
                      e.dataTransfer.setData('text/plain', project._id);
                      setActiveDragId(project._id);
                    }}
                    onDragEnd={() => {
                      setActiveDragId(null);
                      setDragOverColumn(null);
                    }}
                    onClick={(e) => {
                      if (e.target.closest('button')) return;
                      onViewDetails(project);
                    }}
                    className={`p-4 rounded-xl border transition-all duration-200 space-y-3 cursor-pointer ${
                      activeDragId === project._id
                        ? 'opacity-30 border-dashed border-slate-400 bg-slate-100/50 scale-[0.98]'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white/40 dark:bg-slate-900/30 hover:shadow-md hover:scale-[1.01] hover:border-indigo-500/50 dark:hover:border-indigo-400/40'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 flex-1">
                        {project.title}
                      </h4>
                      {isOverdue(project) && (
                        <span className="flex-shrink-0 px-2 py-0.5 text-[10px] font-bold rounded bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800/40 animate-pulse">
                          Overdue
                        </span>
                      )}
                    </div>

                    {/* Description excerpt */}
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>

                    {/* Technologies */}
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {project.technologies.slice(0, 2).map((tech, idx) => (
                          <span 
                            key={idx} 
                            className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-355 border border-slate-200/50 dark:border-slate-800/40"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 2 && (
                          <span className="px-1 py-0.5 text-[9px] font-bold text-slate-450 dark:text-slate-500">
                            +{project.technologies.length - 2}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/40 text-[11px] font-medium text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span className="line-clamp-1 text-slate-700 dark:text-slate-300">{project.studentName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className={`w-3.5 h-3.5 ${isOverdue(project) ? 'text-rose-500' : 'text-slate-400'}`} />
                        <span className={isOverdue(project) ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}>
                          Due {formatDate(project.dueDate)}
                        </span>
                      </div>
                    </div>

                    {/* Action Toolbar */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/40">
                      {/* Left/Right transition controls */}
                      <div className="flex items-center gap-1">
                        {col.id === 'In Progress' && (
                          <button
                            onClick={() => onUpdateStatus(project._id, 'Pending')}
                            disabled={!isAdmin}
                            className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Move back to Pending"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {col.id === 'Completed' && (
                          <button
                            onClick={() => onUpdateStatus(project._id, 'In Progress')}
                            disabled={!isAdmin}
                            className="p-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title="Move back to In Progress"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        
                        {col.id === 'Pending' && (
                          <button
                            onClick={() => onUpdateStatus(project._id, 'In Progress')}
                            disabled={!isAdmin}
                            className="flex items-center gap-0.5 px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/40 text-[10px] font-bold transition-all disabled:opacity-40 cursor-pointer"
                          >
                            <span>Start</span> <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {col.id === 'In Progress' && (
                          <button
                            onClick={() => onUpdateStatus(project._id, 'Completed')}
                            disabled={!isAdmin}
                            className="flex items-center gap-0.5 px-2 py-1 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 text-[10px] font-bold transition-all disabled:opacity-40 cursor-pointer"
                          >
                            <span>Complete</span> <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Edit/Delete controls */}
                      {isAdmin ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onEdit(project)}
                            className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(project._id)}
                            className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                          <ShieldAlert className="w-3 h-3 text-slate-400" /> View Only
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
