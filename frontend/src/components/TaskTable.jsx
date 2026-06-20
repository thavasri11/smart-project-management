import React from 'react';
import { Link } from 'react-router-dom';

const TaskTable = ({ tasks, onComplete, onDelete }) => {
  const isOverdue = (dueDate, status) => {
    if (status === 'Completed') return false;
    const offset = new Date().getTimezoneOffset() * 60000;
    const todayStr = new Date(Date.now() - offset).toISOString().split('T')[0];
    return dueDate < todayStr;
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
    <div className="glass-card p-4 overflow-hidden" id="task-table-container">
      <div className="table-responsive">
        <table className="table table-custom table-hover align-middle mb-0">
          <thead>
            <tr>
              <th scope="col" style={{ width: '25%' }}>Task Title</th>
              <th scope="col" style={{ width: '25%' }}>Description</th>
              <th scope="col">Status</th>
              <th scope="col">Priority</th>
              <th scope="col" style={{ width: '12%' }}>Progress</th>
              <th scope="col">Due Date</th>
              <th scope="col" className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const taskOverdue = isOverdue(task.due_date, task.status);
              return (
                <tr key={task.id} className="table-row-hover" id={`task-row-${task.id}`}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span className="fw-semibold text-white d-block text-truncate" style={{ maxWidth: '240px' }} title={task.title}>
                        {task.title}
                      </span>
                      {taskOverdue && (
                        <span className="badge bg-danger text-white px-2 py-0.5 rounded-pill" style={{ fontSize: '0.65rem' }}>
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <p className="text-secondary small mb-0 text-truncate" style={{ maxWidth: '250px' }} title={task.description}>
                      {task.description}
                    </p>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusClass(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td>
                    <span className={`priority-tag ${getPriorityClass(task.priority)}`}>
                      <i className="bi bi-flag-fill"></i> {task.priority}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress-custom flex-grow-1" style={{ minWidth: '60px' }}>
                        <div 
                          className="progress-bar-custom" 
                          style={{ width: `${task.progress}%`, backgroundColor: task.status === 'Completed' ? '#22c55e' : undefined }}
                        ></div>
                      </div>
                      <span className="small text-muted">{task.progress}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={taskOverdue ? 'text-danger fw-semibold' : 'text-secondary'}>
                      {task.due_date}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex justify-content-end gap-2">
                      {task.status !== 'Completed' && (
                        <button
                          className="btn btn-sm btn-outline-success p-2"
                          onClick={() => onComplete(task.id)}
                          title="Complete Task"
                          id={`btn-complete-table-${task.id}`}
                          style={{ width: '36px', height: '36px', borderRadius: '8px' }}
                        >
                          <i className="bi bi-check-lg"></i>
                        </button>
                      )}
                      <Link
                        to={`/edit/${task.id}`}
                        className="btn btn-sm btn-outline-light p-2"
                        title="Edit Task"
                        id={`btn-edit-table-${task.id}`}
                        style={{ width: '36px', height: '36px', borderRadius: '8px' }}
                      >
                        <i className="bi bi-pencil-square"></i>
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger p-2"
                        onClick={() => onDelete(task.id)}
                        title="Delete Task"
                        id={`btn-delete-table-${task.id}`}
                        style={{ width: '36px', height: '36px', borderRadius: '8px' }}
                      >
                        <i className="bi bi-trash3-fill"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskTable;
