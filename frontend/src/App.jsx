import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { useWebSocket } from './context/WebSocketContext';
import { api } from './services/api';
import Navbar from './components/Navbar';
import StatsBar from './components/StatsBar';
import TaskBoard from './components/TaskBoard';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import AuthModal from './components/AuthModal';
import { Search, LayoutGrid, List, Plus, RefreshCw, LogIn } from 'lucide-react';

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const { subscribe } = useWebSocket();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('board'); // 'board' or 'list'

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Modal states
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultColumnStatus, setDefaultColumnStatus] = useState('todo');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Fetch tasks and statistics
  const fetchTasksAndStats = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [tasksRes, statsRes] = await Promise.all([
        api.getTasks({
          status: statusFilter,
          priority: priorityFilter,
          search: searchTerm
        }),
        api.getTaskStats()
      ]);
      setTasks(tasksRes.tasks || []);
      setStats(statsRes.stats || null);
    } catch (err) {
      console.error('Failed to load tasks/stats:', err);
    } finally {
      setLoading(false);
    }
  }, [user, statusFilter, priorityFilter, searchTerm]);

  useEffect(() => {
    fetchTasksAndStats();
  }, [fetchTasksAndStats]);

  // Real-time WebSocket synchronization listener
  useEffect(() => {
    const unsubscribe = subscribe((event) => {
      if (['TASK_CREATED', 'TASK_UPDATED', 'TASK_DELETED'].includes(event.type)) {
        // Automatically re-fetch or sync state silently
        fetchTasksAndStats();
      }
    });
    return () => unsubscribe();
  }, [subscribe, fetchTasksAndStats]);

  // Task Handlers
  const handleOpenCreateTask = (status = 'todo') => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setEditingTask(null);
    setDefaultColumnStatus(status);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        await api.updateTask(editingTask.id, taskData);
      } else {
        await api.createTask(taskData);
      }
      setIsTaskModalOpen(false);
      fetchTasksAndStats();
    } catch (err) {
      console.error('Failed to save task:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.deleteTask(taskId);
      fetchTasksAndStats();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      // Optimistic UI update
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
      await api.updateTask(taskId, { status: newStatus });
      fetchTasksAndStats();
    } catch (err) {
      console.error('Failed to update status:', err);
      fetchTasksAndStats();
    }
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Loading TaskFlow...
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar
        onOpenCreateTask={() => handleOpenCreateTask('todo')}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      <main className="main-content">
        {!user ? (
          <div className="hero-landing-card">
            <div className="hero-badge">Workspace Productivity</div>
            <h2 className="hero-title">
              Manage projects, collaborate in real-time, execute faster.
            </h2>
            <p className="hero-subtitle">
              An intuitive workspace for high-velocity teams. Track workflows with interactive Kanban boards, smart filters, and instant state synchronization.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                style={{ fontSize: '0.95rem', padding: '0.8rem 1.8rem' }}
                onClick={() => setIsAuthModalOpen(true)}
              >
                <LogIn size={17} />
                <span>Get Started — It's Free</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top Stats Overview */}
            <StatsBar stats={stats} />

            {/* Controls Bar: Search, Filters & View Toggle */}
            <div className="controls-bar">
              <div className="search-input-wrapper">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search tasks by title or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filter-group">
                <select
                  className="filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  className="filter-select"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority</option>
                </select>

                <div className="view-toggle">
                  <button
                    className={`view-btn ${viewMode === 'board' ? 'active' : ''}`}
                    onClick={() => setViewMode('board')}
                    title="Kanban Board View"
                  >
                    <LayoutGrid size={15} />
                    <span>Board</span>
                  </button>
                  <button
                    className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="List View"
                  >
                    <List size={15} />
                    <span>List</span>
                  </button>
                </div>

                <button
                  className="btn btn-secondary btn-icon"
                  onClick={fetchTasksAndStats}
                  title="Refresh Tasks"
                >
                  <RefreshCw size={15} className={loading ? 'spin' : ''} />
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => handleOpenCreateTask('todo')}
                >
                  <Plus size={16} />
                  <span>Create Task</span>
                </button>
              </div>
            </div>

            {/* Task Views */}
            {viewMode === 'board' ? (
              <TaskBoard
                tasks={tasks}
                onEdit={handleOpenEditTask}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                onOpenCreateTask={handleOpenCreateTask}
              />
            ) : (
              <TaskList
                tasks={tasks}
                onEdit={handleOpenEditTask}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
              />
            )}
          </>
        )}
      </main>

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        defaultStatus={defaultColumnStatus}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
