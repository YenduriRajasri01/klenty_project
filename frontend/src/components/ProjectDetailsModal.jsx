import React, { useState } from 'react';
import { X, MessageSquare, History, User, Calendar, Send, Shield, Clock, Code } from 'lucide-react';

const ProjectDetailsModal = ({ 
  isOpen, 
  onClose, 
  project, 
  onAddComment, 
  user 
}) => {
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' or 'activity'
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !project) return null;

  const formatDate = (dateStr, showTime = false) => {
    if (!dateStr) return 'N/A';
    try {
      const options = showTime 
        ? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateStr).toLocaleDateString(undefined, options);
    } catch {
      return dateStr;
    }
  };

  const isOverdue = () => {
    if (project.status === 'Completed' || !project.dueDate) return false;
    return new Date(project.dueDate) < new Date().setHours(0,0,0,0);
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    setError('');
    try {
      await onAddComment(project._id, {
        text: commentText.trim(),
        author: user.email
      });
      setCommentText('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit comment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusConfig = {
    'Completed': 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30',
    'In Progress': 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/30',
    'Pending': 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/30'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      {/* Modal Content Container */}
      <div className="relative glass-panel rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden animate-slide-up flex flex-col md:flex-row max-h-[85vh]">
        
        {/* Left Side: Project Summary */}
        <div className="w-full md:w-5/12 p-6 border-b md:border-b-0 md:border-r border-slate-200/50 dark:border-slate-800/40 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-950/25">
          <div className="space-y-4">
            <div>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusConfig[project.status] || statusConfig.Pending}`}>
                {project.status}
              </span>
              {isOverdue() && (
                <span className="ml-2 px-2.5 py-1 text-xs font-semibold rounded-full border bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/40 animate-pulse">
                  Overdue
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              {project.title}
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-h-[160px] overflow-y-auto pr-1">
              {project.description}
            </p>

            {project.technologies && project.technologies.length > 0 && (
              <div className="pt-2">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider mb-1.5">Technologies</p>
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech, idx) => (
                    <span 
                      key={idx} 
                      className="px-2 py-0.5 text-xs font-semibold rounded-lg bg-slate-200/50 dark:bg-slate-800 text-slate-705 dark:text-slate-300 border border-slate-200/30 dark:border-slate-800/40"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/30 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300 font-medium">
              <User className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Student Name</p>
                <p>{project.studentName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300 font-medium">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Due Date</p>
                <p className={isOverdue() ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}>
                  {formatDate(project.dueDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300 font-medium">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Created At</p>
                <p>{formatDate(project.createdAt)}</p>
              </div>
            </div>

            {project.githubRepository && (
              <div className="flex items-start gap-2.5 text-slate-600 dark:text-slate-350 font-medium pt-1">
                <Code className="w-4 h-4 text-slate-400 mt-1 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">GitHub Codebase</p>
                  <a 
                    href={project.githubRepository} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-indigo-650 dark:text-indigo-400 hover:underline break-all block"
                  >
                    {project.githubRepository.replace(/^https?:\/\/(www\.)?github\.com\//, '')}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Tabbed panel (Comments & Activity History) */}
        <div className="w-full md:w-7/12 flex flex-col bg-white/20 dark:bg-slate-900/10 min-h-[350px] md:min-h-[500px]">
          
          {/* Header & Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 px-6 py-3 flex-shrink-0">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab('comments')}
                className={`flex items-center gap-2 py-2 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'comments'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Comments</span>
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                  {project.comments?.length || 0}
                </span>
              </button>
              
              <button
                onClick={() => setActiveTab('activity')}
                className={`flex items-center gap-2 py-2 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'activity'
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Activity History</span>
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                  {project.activities?.length || 0}
                </span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-800/50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
            
            {activeTab === 'comments' ? (
              <div className="flex flex-col h-full justify-between gap-4">
                
                {/* Comments List */}
                <div className="flex-grow space-y-4 overflow-y-auto max-h-[300px] pr-1">
                  {!project.comments || project.comments.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="text-xs">No comments yet. Start the conversation!</p>
                    </div>
                  ) : (
                    project.comments.map((comment, idx) => {
                      const isAdminComment = comment.author?.includes('admin');
                      const isCurrentUser = comment.author === user.email;

                      return (
                        <div 
                          key={comment._id || idx} 
                          className={`flex flex-col space-y-1 max-w-[85%] ${
                            isCurrentUser ? 'ml-auto items-end' : 'mr-auto items-start'
                          }`}
                        >
                          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                            <span>{comment.author}</span>
                            {isAdminComment && (
                              <span className="inline-flex items-center gap-0.5 px-1 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[8px]">
                                <Shield className="w-2.5 h-2.5" /> Staff
                              </span>
                            )}
                          </div>
                          
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                            isCurrentUser 
                              ? 'bg-indigo-600 text-white rounded-tr-none'
                              : 'bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/40 text-slate-800 dark:text-slate-100 rounded-tl-none'
                          }`}>
                            <p>{comment.text}</p>
                          </div>
                          
                          <span className="text-[9px] text-slate-400 dark:text-slate-500">
                            {formatDate(comment.createdAt, true)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add Comment Input Form */}
                <form onSubmit={handleSubmitComment} className="border-t border-slate-200/50 dark:border-slate-800/40 pt-4 flex-shrink-0">
                  {error && <p className="text-xs text-rose-500 mb-2 font-medium">{error}</p>}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Type a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm transition-all input-focus-ring"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim() || isSubmitting}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all disabled:opacity-40 disabled:scale-100 cursor-pointer"
                      title="Send Comment"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>

              </div>
            ) : (
              /* Activity Timeline */
              <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
                {!project.activities || project.activities.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                    <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">No activity logs recorded.</p>
                  </div>
                ) : (
                  <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-3 pl-6 space-y-6">
                    {project.activities.map((act, idx) => {
                      // Icon color based on activity type
                      let dotColor = 'bg-slate-400 ring-slate-100 dark:ring-slate-900';
                      if (act.action.includes('created')) {
                        dotColor = 'bg-indigo-500 ring-indigo-100 dark:ring-indigo-950';
                      } else if (act.action.includes('Status updated') || act.action.includes('Status changed')) {
                        if (act.action.includes('Completed')) {
                          dotColor = 'bg-emerald-500 ring-emerald-100 dark:ring-emerald-950';
                        } else if (act.action.includes('In Progress')) {
                          dotColor = 'bg-sky-500 ring-sky-100 dark:ring-sky-950';
                        } else {
                          dotColor = 'bg-amber-500 ring-amber-100 dark:ring-amber-950';
                        }
                      } else if (act.action.includes('comment')) {
                        dotColor = 'bg-teal-500 ring-teal-100 dark:ring-teal-950';
                      }

                      return (
                        <div key={act._id || idx} className="relative flex flex-col">
                          {/* Timeline dot */}
                          <span className={`absolute -left-[31px] top-1 rounded-full w-2.5 h-2.5 ring-4 ${dotColor}`}></span>
                          
                          <div className="flex items-baseline justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-805 dark:text-slate-200">
                              {act.action}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                              {formatDate(act.createdAt, true)}
                            </span>
                          </div>
                          
                          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                            by {act.performedBy}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default ProjectDetailsModal;
