import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, ArrowUpDown, RefreshCw, Sparkles, LayoutGrid, Kanban } from 'lucide-react';
import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import ProjectList from './components/ProjectList';
import ProjectForm from './components/ProjectForm';
import KanbanBoard from './components/KanbanBoard';
import Login from './components/Login';
import Modal from './components/Modal';
import { ToastContainer } from './components/Toast';
import { projectService } from './services/api';
import { useAuth } from './context/AuthContext';
import ProjectDetailsModal from './components/ProjectDetailsModal';

function App() {
  const { user } = useAuth();
  
  // App view modes
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'board'

  // Data states
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState('In-Memory Fallback');
  const [isConnected, setIsConnected] = useState(true);
  
  // Modals & form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Search/Filter/Sort states
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Toast trigger helper
  const addToast = useCallback((type, message) => {
    setToasts(prev => [...prev, { id: Math.random().toString(), type, message }]);
  }, []);

  const handleCloseToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch all data
  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = {
        search: searchQuery || undefined,
        status: statusFilter === 'All' ? undefined : statusFilter,
        sort: sortBy
      };

      const [projectsRes, statsRes] = await Promise.all([
        projectService.getProjects(params),
        projectService.getStats()
      ]);

      setProjects(projectsRes.data);
      setStats(statsRes.data);
      setDbStatus(projectsRes.database || 'MongoDB');
      setIsConnected(true);
    } catch (err) {
      console.error('Fetch error:', err);
      setIsConnected(false);
      setProjects([]);
      setStats({ total: 0, pending: 0, inProgress: 0, completed: 0 });
      addToast('error', 'Failed to fetch project data. Is the backend server running?');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, sortBy, user, addToast]);

  // Debounce search
  useEffect(() => {
    if (user) {
      const handler = setTimeout(() => {
        setSearchQuery(searchInput);
      }, 450);
      return () => clearTimeout(handler);
    }
  }, [searchInput, user]);

  // Load initially and when queries change
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [fetchData, user]);

  // Form submission handler (create or update)
  const handleFormSubmit = async (formData) => {
    const payload = { ...formData, userEmail: user.email };
    if (editingProject) {
      await projectService.updateProject(editingProject._id, payload);
      addToast('success', 'Student project details updated successfully');
    } else {
      await projectService.createProject(payload);
      addToast('success', 'New student project added successfully');
    }
    fetchData();
  };

  // Quick Status changer (for Kanban board transitions)
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await projectService.updateProject(id, { status: newStatus, userEmail: user.email });
      addToast('success', `Status moved to ${newStatus}`);
      fetchData();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to update stage');
    }
  };

  // Details modal view handler
  const handleViewDetails = async (project) => {
    try {
      const res = await projectService.getProject(project._id);
      setSelectedProject(res.data);
      setIsDetailsOpen(true);
    } catch (err) {
      console.error('Error fetching project details:', err);
      addToast('error', 'Failed to retrieve project details.');
    }
  };

  // Comment posting handler
  const handlePostComment = async (projectId, commentData) => {
    const res = await projectService.addComment(projectId, commentData);
    setSelectedProject(res.data);
    fetchData();
  };

  // Delete project handler
  const handleConfirmDelete = async () => {
    if (!deletingProjectId) return;
    try {
      await projectService.deleteProject(deletingProjectId);
      addToast('success', 'Project removed from the portal');
      fetchData();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to remove project');
    } finally {
      setDeletingProjectId(null);
    }
  };

  // Open Edit form
  const handleEdit = (project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  // Open Delete dialog
  const handleDelete = (id) => {
    setDeletingProjectId(id);
    setIsDeleteModalOpen(true);
  };

  // Reset filters
  const handleClearFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setStatusFilter('All');
    setSortBy('newest');
  };

  const hasActiveFilters = searchQuery !== '' || statusFilter !== 'All' || sortBy !== 'newest';
  const isAdmin = user?.role === 'Admin';

  // Auth gate check
  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300">
      
      {/* Header Bar */}
      <Header dbStatus={dbStatus} isConnected={isConnected} />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Banner Title and Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Department of Computer Science
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Student Projects Portal
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
              Monitor, review, and organize mini projects for current semester students.
            </p>
          </div>

          {/* Add Project: Admin only */}
          {isAdmin && (
            <button
              onClick={() => {
                setEditingProject(null);
                setIsFormOpen(true);
              }}
              disabled={!isConnected}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/35 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              Add Project
            </button>
          )}
        </div>

        {/* Dashboard Stats */}
        <DashboardStats stats={stats} />

        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/40 glass-panel shadow-sm">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by project title or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all input-focus-ring"
            />
          </div>

          {/* Filters & Sort select elements */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* View Mode Toggle (Grid vs Kanban Board) */}
            <div className="flex rounded-xl bg-slate-200/60 dark:bg-slate-900/60 p-1 border border-slate-200/30 dark:border-slate-800/20 mr-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                onClick={() => setViewMode('board')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'board'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>
            </div>

            {/* Filter by Status */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm text-slate-700 dark:text-slate-300 font-medium transition-all input-focus-ring"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Sort by Date */}
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-4 h-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-sm text-slate-700 dark:text-slate-300 font-medium transition-all input-focus-ring"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchData}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-all input-focus-ring cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

        </div>

        {/* Conditional Layout view toggle */}
        {viewMode === 'grid' ? (
          <ProjectList
            projects={projects}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewDetails={handleViewDetails}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        ) : (
          <KanbanBoard
            projects={projects}
            userRole={user.role}
            onUpdateStatus={handleUpdateStatus}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewDetails={handleViewDetails}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="w-full py-6 mt-12 border-t border-slate-200/50 dark:border-slate-800/40 bg-white/30 dark:bg-slate-950/20 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Department of Computer Science. Student Project Portal.
      </footer>

      {/* Modals & Portal Overlays */}
      <ProjectForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleFormSubmit}
        project={editingProject}
      />

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Project Removal"
        message="Are you sure you want to delete this mini project? This action cannot be undone and the record will be permanently deleted."
        confirmText="Remove"
        type="danger"
      />

      <ProjectDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
        onAddComment={handlePostComment}
        user={user}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onClose={handleCloseToast} />

    </div>
  );
}

export default App;
