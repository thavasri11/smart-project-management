import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

import { getTasks, updateTask, deleteTask, getDashboardStats } from '../services/api';
import DashboardStats from '../components/DashboardStats';
import HealthScore from '../components/HealthScore';
import TaskCard from '../components/TaskCard';
import TaskTable from '../components/TaskTable';
import Spinner from '../components/Spinner';
import ConfirmModal from '../components/ConfirmModal';

// Register Chart.js components
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = ({ triggerAlert }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, taskId: null, taskTitle: '' });

  // Debounced search trigger / refresh list
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchDashboardData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, statusFilter, priorityFilter, sortBy]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const tasksData = await getTasks({ search, status: statusFilter, priority: priorityFilter, sortBy });
      const statsData = await getDashboardStats();
      setTasks(tasksData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      triggerAlert('Failed to load project dashboard details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async (id) => {
    try {
      await updateTask(id, { status: 'Completed', progress: 100 });
      triggerAlert('Task marked as completed successfully!', 'success');
      fetchDashboardData();
    } catch (error) {
      console.error('Error completing task:', error);
      triggerAlert(error.response?.data?.error || 'Failed to complete task.', 'error');
    }
  };

  // Open confirm modal instead of window.confirm
  const handleDeleteTask = (id) => {
    const task = tasks.find(t => t.id === id);
    setConfirmModal({ isOpen: true, taskId: id, taskTitle: task?.title || 'this task' });
  };

  const handleConfirmDelete = async () => {
    const { taskId } = confirmModal;
    setConfirmModal({ isOpen: false, taskId: null, taskTitle: '' });
    try {
      await deleteTask(taskId);
      triggerAlert('Task deleted successfully!', 'success');
      fetchDashboardData();
    } catch (error) {
      console.error('Error deleting task:', error);
      triggerAlert(error.response?.data?.error || 'Failed to delete task.', 'error');
    }
  };

  const handleCancelDelete = () => {
    setConfirmModal({ isOpen: false, taskId: null, taskTitle: '' });
  };

  // Chart configuration data
  const pieData = stats?.distributions?.status ? {
    labels: ['Pending', 'In Progress', 'Completed'],
    datasets: [
      {
        data: [
          stats.distributions.status.Pending || 0,
          stats.distributions.status['In Progress'] || 0,
          stats.distributions.status.Completed || 0
        ],
        backgroundColor: ['rgba(245, 158, 11, 0.7)', 'rgba(59, 130, 246, 0.7)', 'rgba(34, 197, 94, 0.7)'],
        borderColor: ['#f59e0b', '#3b82f6', '#22c55e'],
        borderWidth: 1,
      },
    ],
  } : null;

  const barData = stats?.distributions?.priority ? {
    labels: ['Low', 'Medium', 'High'],
    datasets: [
      {
        label: 'Tasks',
        data: [
          stats.distributions.priority.Low || 0,
          stats.distributions.priority.Medium || 0,
          stats.distributions.priority.High || 0
        ],
        backgroundColor: ['rgba(59, 130, 246, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(239, 68, 68, 0.7)'],
        borderColor: ['#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 1,
      },
    ],
  } : null;

  const progressData = stats?.distributions?.progress ? {
    labels: ['0-25%', '26-50%', '51-75%', '76-100%'],
    datasets: [
      {
        label: 'Tasks Count',
        data: [
          stats.distributions.progress['0-25%'] || 0,
          stats.distributions.progress['26-50%'] || 0,
          stats.distributions.progress['51-75%'] || 0,
          stats.distributions.progress['76-100%'] || 0
        ],
        backgroundColor: 'rgba(34, 197, 94, 0.5)',
        borderColor: '#22c55e',
        borderWidth: 1.5,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 11 }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#94a3b8', font: { family: 'Inter', size: 10 }, precision: 0 }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 11 }
        }
      }
    }
  };

  return (
    <div id="dashboard-page">
      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title="Delete Task?"
        message={`"${confirmModal.taskTitle}" will be permanently deleted and cannot be recovered.`}
        confirmText="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      {/* Visual Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4 animate-fade-up">
        <div>
          <h1 className="fw-bold brand-font mb-1 text-white">Project Dashboard</h1>
          <p className="text-secondary mb-0">Monitor workspace tasks, priority scopes, and real-time health ratios.</p>
        </div>
        <Link to="/add" className="btn btn-primary-custom" id="btn-create-task-dashboard">
          <i className="bi bi-plus-circle me-2"></i>Create Task
        </Link>
      </div>

      {/* Top Section: Health & Stat Cards */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-8">
          <DashboardStats stats={stats} />
        </div>
        <div className="col-12 col-lg-4 animate-fade-scale">
          <HealthScore health={stats?.health} />
        </div>
      </div>

      {/* Charts Section */}
      {stats?.totalTasks > 0 && (
        <div className="row g-4 mb-4" id="charts-container">
          <div className="col-12 col-md-6 col-lg-4 chart-animate" style={{ animationDelay: '0.05s' }}>
            <div className="glass-card p-4" style={{ height: '300px' }}>
              <h5 className="text-secondary fw-semibold mb-3">Task Status</h5>
              <div style={{ height: '220px' }}>
                {pieData && <Pie data={pieData} options={pieOptions} />}
              </div>
            </div>
          </div>
          <div className="col-12 col-md-6 col-lg-4 chart-animate" style={{ animationDelay: '0.15s' }}>
            <div className="glass-card p-4" style={{ height: '300px' }}>
              <h5 className="text-secondary fw-semibold mb-3">Priority Distribution</h5>
              <div style={{ height: '220px' }}>
                {barData && <Bar data={barData} options={chartOptions} />}
              </div>
            </div>
          </div>
          <div className="col-12 col-lg-4 chart-animate" style={{ animationDelay: '0.25s' }}>
            <div className="glass-card p-4" style={{ height: '300px' }}>
              <h5 className="text-secondary fw-semibold mb-3">Progress Breakdown</h5>
              <div style={{ height: '220px' }}>
                {progressData && <Bar data={progressData} options={chartOptions} />}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Control Bar */}
      <div className="glass-card p-4 mb-4">
        <div className="row g-3 align-items-center">
          {/* Search bar */}
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 border-secondary text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                id="search-tasks-input"
              />
            </div>
          </div>

          {/* Status filter */}
          <div className="col-6 col-sm-4 col-md-2">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              id="filter-status-select"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority filter */}
          <div className="col-6 col-sm-4 col-md-2">
            <select
              className="form-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              id="filter-priority-select"
            >
              <option value="">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="col-12 col-sm-4 col-md-2">
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              id="sort-tasks-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="priority">Priority (High → Low)</option>
            </select>
          </div>

          {/* View Toggler */}
          <div className="col-12 col-md-2 d-flex justify-content-md-end">
            <div className="btn-group border border-secondary" style={{ borderRadius: '10px', overflow: 'hidden' }}>
              <button
                type="button"
                className={`btn btn-sm py-2 px-3 ${viewMode === 'cards' ? 'btn-success text-dark' : 'btn-dark text-secondary'}`}
                onClick={() => setViewMode('cards')}
                id="toggle-view-cards"
                title="Grid View"
              >
                <i className="bi bi-grid-fill"></i>
              </button>
              <button
                type="button"
                className={`btn btn-sm py-2 px-3 ${viewMode === 'table' ? 'btn-success text-dark' : 'btn-dark text-secondary'}`}
                onClick={() => setViewMode('table')}
                id="toggle-view-table"
                title="Table List View"
              >
                <i className="bi bi-list-ol"></i>
              </button>
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {(statusFilter || priorityFilter || search) && (
          <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top border-secondary">
            <span className="text-muted small me-1" style={{ paddingTop: '2px' }}>Active filters:</span>
            {search && (
              <span className="badge rounded-pill" style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)', fontSize: '0.75rem', padding: '5px 10px' }}>
                <i className="bi bi-search me-1"></i>"{search}"
                <button className="btn-close btn-close-white ms-2" style={{ fontSize: '0.55rem' }} onClick={() => setSearch('')}></button>
              </span>
            )}
            {statusFilter && (
              <span className="badge rounded-pill" style={{ background: 'rgba(59,130,246,0.2)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', fontSize: '0.75rem', padding: '5px 10px' }}>
                <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }}></i>{statusFilter}
                <button className="btn-close btn-close-white ms-2" style={{ fontSize: '0.55rem' }} onClick={() => setStatusFilter('')}></button>
              </span>
            )}
            {priorityFilter && (
              <span className="badge rounded-pill" style={{ background: 'rgba(245,158,11,0.2)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)', fontSize: '0.75rem', padding: '5px 10px' }}>
                <i className="bi bi-flag-fill me-1"></i>{priorityFilter}
                <button className="btn-close btn-close-white ms-2" style={{ fontSize: '0.55rem' }} onClick={() => setPriorityFilter('')}></button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Lists Section */}
      {loading ? (
        <Spinner />
      ) : tasks.length === 0 ? (
        <div className="glass-card p-5 text-center my-4 animate-fade-up" id="empty-state">
          <div className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex p-4 mb-4">
            <i className="bi bi-folder-x fs-1"></i>
          </div>
          <h3 className="fw-bold mb-2">No tasks found</h3>
          <p className="text-secondary mx-auto mb-4" style={{ maxWidth: '400px' }}>
            There are currently no tasks matching your filters. Refine your query or create a new task to begin.
          </p>
          <Link to="/add" className="btn btn-primary-custom">
            <i className="bi bi-plus-circle me-2"></i>Create Task
          </Link>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="row g-4" id="task-cards-list">
          {tasks.map((task, index) => (
            <div key={task.id} className="col-12 col-md-6 col-lg-4">
              <TaskCard
                task={task}
                onComplete={handleCompleteTask}
                onDelete={handleDeleteTask}
                animDelay={index * 60}
              />
            </div>
          ))}
        </div>
      ) : (
        <TaskTable
          tasks={tasks}
          onComplete={handleCompleteTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
};

export default Dashboard;
