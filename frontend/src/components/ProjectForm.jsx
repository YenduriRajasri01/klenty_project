import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';

const ProjectForm = ({ isOpen, onClose, onSubmit, project = null }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    studentName: '',
    status: 'Pending',
    dueDate: '',
    githubRepository: '',
    technologies: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (project) {
      // Format ISO string date to YYYY-MM-DD for date input
      const formattedDate = project.dueDate 
        ? new Date(project.dueDate).toISOString().split('T')[0]
        : '';

      setFormData({
        title: project.title || '',
        description: project.description || '',
        studentName: project.studentName || '',
        status: project.status || 'Pending',
        dueDate: formattedDate,
        githubRepository: project.githubRepository || '',
        technologies: project.technologies ? project.technologies.join(', ') : ''
      });
    } else {
      setFormData({
        title: '',
        description: '',
        studentName: '',
        status: 'Pending',
        dueDate: '',
        githubRepository: '',
        technologies: ''
      });
    }
    setErrors({});
  }, [project, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 5) {
      newErrors.description = 'Description must be at least 5 characters';
    }

    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Student name is required';
    } else if (formData.studentName.trim().length < 2) {
      newErrors.studentName = 'Student name must be at least 2 characters';
    }

    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setShake(true);
      setTimeout(() => setShake(false), 500); // Reset shake state
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        githubRepository: formData.githubRepository.trim(),
        technologies: formData.technologies
          ? formData.technologies.split(',').map(t => t.trim()).filter(Boolean)
          : []
      };
      await onSubmit(payload);
      onClose();
    } catch (err) {
      // Handle server-side validation error structure
      if (err.response && err.response.data && err.response.data.errors) {
        const serverErrors = {};
        err.response.data.errors.forEach(e => {
          serverErrors[e.field] = e.message;
        });
        setErrors(serverErrors);
        setShake(true);
        setTimeout(() => setShake(false), 500);
      } else {
        setErrors({ submit: err.response?.data?.error || err.message || 'An error occurred while saving.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      {/* Form Content */}
      <div className={`relative glass-panel rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh] ${
        shake ? 'animate-shake' : ''
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/40">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {project ? 'Edit Mini Project' : 'Add New Mini Project'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1.5 rounded-lg hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errors.submit && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-600 dark:text-rose-400 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{errors.submit}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Project Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Smart Greenhouse Controller"
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring ${
                errors.title 
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.title}
              </p>
            )}
          </div>

          {/* Student Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Student Name
            </label>
            <input
              type="text"
              name="studentName"
              value={formData.studentName}
              onChange={handleChange}
              placeholder="e.g. Alice Johnson"
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring ${
                errors.studentName 
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {errors.studentName && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.studentName}
              </p>
            )}
          </div>

          {/* GitHub Repository */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              GitHub Repository URL (Optional)
            </label>
            <input
              type="url"
              name="githubRepository"
              value={formData.githubRepository}
              onChange={handleChange}
              placeholder="e.g. https://github.com/username/project"
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring ${
                errors.githubRepository 
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {errors.githubRepository && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.githubRepository}
              </p>
            )}
          </div>

          {/* Technologies Used */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Technologies (Optional, comma-separated)
            </label>
            <input
              type="text"
              name="technologies"
              value={formData.technologies}
              onChange={handleChange}
              placeholder="e.g. React, Node.js, Tailwind CSS"
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring ${
                errors.technologies 
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {errors.technologies && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.technologies}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all input-focus-ring"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring ${
                  errors.dueDate 
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Project Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the objective, technology stack, and deliverables of the project..."
              className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 dark:bg-slate-900/45 text-slate-900 dark:text-white transition-all input-focus-ring resize-none ${
                errors.description 
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25' 
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            ></textarea>
            {errors.description && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.description}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/40 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-2 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;
