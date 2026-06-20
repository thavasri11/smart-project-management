import React from 'react';
import { Link } from 'react-router-dom';

const TaskCard = ({ task, onComplete, onDelete, animDelay = 0 }) => {
  // Overdue detection using local date comparison
  const todayStr = (() => {
    const offset = new Date().getTimezoneOffset() * 60000;
    return new Date(Date.now() - offset).toISOString().split('T')[0];
  })();

  const isOverdue = task.status !== 'Completed' && task.due_date < todayStr;

  // Days remaining / overdue badge
  const getDaysBadge = () => {
    if (task.status === 'Completed') return null;
    const today = new Date(todayStr);
    const due = new Date(task.due_date);
    const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return (
        <span className="days-badge days-badge-overdue">
          <i className="bi bi-alarm-fill"></i>
          {Math.abs(diffDays)}d overdue
        </span>
      );
    } else if (diffDays <= 3) {
      return (
        <span className="days-badge days-badge-urgent">
          <i className="bi bi-clock-fill"></i>
          {diffDays === 0 ? 'Due today' : `${diffDays}d left`}
        </span>
      );
    } else {
      return (
        <span className="days-badge days-badge-ok">
          <i className="bi bi-calendar-check"></i>
          {diffDays}d left
        </span>
      );
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'In Progress': return 'status-inprogress';
      case 'Completed': return 'status-completed';
      default: return 'status-pending';
    }
  };

  return (
    <div
      className={`glass-card p-4 h-100 d-flex flex-column justify-content-between task-card-animated ${
        isOverdue ? 'overdue-border overdue-glow' : ''
      }`}
      id={`task-card-${task.id}`}
      style={{ animationDelay: `${animDelay}ms` }}
    >
      <div>
        <div className="d-flex justify-content-between align-items-start mb-3 gap-2">
          <div className="d-flex flex-wrap gap-2">
            <span className={`priority-tag ${getPriorityClass(task.priority)}`}>
              <i className="bi bi-flag-fill"></i> {task.priority}
            </span>
            <span className={`status-badge ${getStatusClass(task.status)}`}>
              {task.status}
            </span>
          </div>
          {isOverdue && (
            <span className="badge bg-danger text-white d-flex align-items-center gap-1 border border-danger-subtle px-2 py-1" style={{ fontSize: '0.7rem', flexShrink: 0 }}>
              <i className="bi bi-exclamation-triangle-fill"></i> OVERDUE
            </span>
          )}
        </div>

        <h4 className="fw-bold mb-2" title={task.title} style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
          {task.title}
        </h4>
        <p className="text-secondary small mb-4" style={{ minHeight: '60px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
          {task.description}
        </p>
      </div>

      <div>
        {/* Progress Section */}
        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span className="text-muted small">Progress</span>
            <span className="text-success small fw-bold">{task.progress}%</span>
          </div>
          <div className="progress-custom">
            <div
              className="progress-bar-custom"
              style={{ width: `${task.progress}%`, backgroundColor: task.status === 'Completed' ? '#22c55e' : undefined }}
            ></div>
          </div>
        </div>

        {/* Dates + Days Badge */}
        <div className="border-top border-secondary pt-3 mb-3">
          <div className="d-flex justify-content-between align-items-center mb-2" style={{ fontSize: '0.75rem' }}>
            <div className="text-muted">
              <i className="bi bi-calendar me-1"></i>
              Due: <span className={isOverdue ? 'text-danger fw-bold' : 'text-secondary'}>{task.due_date}</span>
            </div>
            <div className="text-muted">
              <i className="bi bi-clock me-1"></i>
              {task.created_at?.split(' ')[0]}
            </div>
          </div>
          <div>{getDaysBadge()}</div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex justify-content-between align-items-center gap-2">
          {task.status !== 'Completed' ? (
            <button
              className="btn btn-sm btn-outline-success d-flex align-items-center gap-1 flex-grow-1 justify-content-center py-2"
              onClick={() => onComplete(task.id)}
              id={`btn-complete-card-${task.id}`}
              style={{ borderRadius: '8px' }}
            >
              <i className="bi bi-check-lg"></i> Complete
            </button>
          ) : (
            <div className="text-success small fw-semibold d-flex align-items-center gap-1 flex-grow-1 justify-content-center py-2">
              <i className="bi bi-check-circle-fill"></i> Completed
            </div>
          )}

          <div className="d-flex gap-2">
            <Link
              to={`/edit/${task.id}`}
              className="btn btn-sm btn-outline-light d-flex align-items-center justify-content-center p-2"
              id={`btn-edit-card-${task.id}`}
              title="Edit Task"
              style={{ width: '38px', height: '38px', borderRadius: '8px' }}
            >
              <i className="bi bi-pencil-square"></i>
            </Link>
            <button
              className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center p-2"
              onClick={() => onDelete(task.id)}
              id={`btn-delete-card-${task.id}`}
              title="Delete Task"
              style={{ width: '38px', height: '38px', borderRadius: '8px' }}
            >
              <i className="bi bi-trash3-fill"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
