import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createTask } from '../services/api';

const AddTask = ({ triggerAlert }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'Pending',
    priority: 'Medium',
    progress: 0,
    due_date: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Get local YYYY-MM-DD string
  const getLocalTodayString = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().split('T')[0];
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.title.trim()) {
      tempErrors.title = 'Task title is required.';
    }
    if (formData.description.trim().length < 20) {
      tempErrors.description = 'Description must be at least 20 characters long.';
    }
    if (!formData.due_date) {
      tempErrors.due_date = 'Due date is required.';
    } else {
      const todayStr = getLocalTodayString();
      if (formData.due_date < todayStr) {
        tempErrors.due_date = 'Due date cannot be in the past.';
      }
    }
    const progVal = parseInt(formData.progress, 10);
    if (isNaN(progVal) || progVal < 0 || progVal > 100) {
      tempErrors.progress = 'Progress must be between 0 and 100.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'progress' ? (value === '' ? '' : parseInt(value, 10)) : value
    });
    // Clear validation error on change
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      triggerAlert('Please fix the validation errors before submitting.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await createTask(formData);
      triggerAlert('Task created successfully!', 'success');
      navigate('/');
    } catch (error) {
      console.error('Error creating task:', error);
      triggerAlert(error.response?.data?.error || 'Failed to create task.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = getLocalTodayString();
  const descLength = formData.description.trim().length;
  const progressVal = parseInt(formData.progress, 10) || 0;

  return (
    <div className="row justify-content-center animate-fade-up" id="add-task-page">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="glass-card p-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold brand-font mb-0 text-white">
              <i className="bi bi-plus-circle me-2 text-success"></i>Create Task
            </h2>
            <Link to="/" className="btn btn-secondary-custom btn-sm">
              <i className="bi bi-arrow-left me-2"></i>Back to Portal
            </Link>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Title */}
            <div className="mb-3">
              <label htmlFor="title" className="form-label text-secondary fw-semibold">Task Title</label>
              <input
                type="text"
                className={`form-control ${errors.title ? 'is-invalid border-danger' : ''}`}
                id="title"
                name="title"
                placeholder="Enter a descriptive title"
                value={formData.title}
                onChange={handleChange}
                required
              />
              {errors.title && <div className="invalid-feedback">{errors.title}</div>}
            </div>

            {/* Description */}
            <div className="mb-3">
              <label htmlFor="description" className="form-label text-secondary fw-semibold">Description</label>
              <textarea
                className={`form-control ${errors.description ? 'is-invalid border-danger' : ''}`}
                id="description"
                name="description"
                rows="4"
                placeholder="Describe the task expectations and deliverable targets (min 20 characters)..."
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
              {errors.description && <div className="invalid-feedback">{errors.description}</div>}
              <div className="d-flex justify-content-between mt-1">
                <span className="form-text text-muted">Minimum 20 characters</span>
                <span className={`form-text fw-semibold ${descLength >= 20 ? 'text-success' : 'text-warning'}`}>
                  {descLength} / 20
                </span>
              </div>
            </div>

            <div className="row g-3 mb-3">
              {/* Status */}
              <div className="col-12 col-sm-6">
                <label htmlFor="status" className="form-label text-secondary fw-semibold">Status</label>
                <select
                  className="form-select"
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {/* Priority */}
              <div className="col-12 col-sm-6">
                <label htmlFor="priority" className="form-label text-secondary fw-semibold">Priority</label>
                <select
                  className="form-select"
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="row g-3 mb-4">
              {/* Progress Slider */}
              <div className="col-12 col-sm-6">
                <label htmlFor="progress" className="form-label text-secondary fw-semibold d-flex justify-content-between">
                  <span>Progress</span>
                  <span className="progress-slider-value">{progressVal}%</span>
                </label>
                <div className="progress-slider-wrapper pt-2">
                  <input
                    type="range"
                    className={`progress-slider ${errors.progress ? 'is-invalid' : ''}`}
                    id="progress"
                    name="progress"
                    min="0"
                    max="100"
                    step="5"
                    value={formData.progress}
                    onChange={handleChange}
                    style={{ backgroundSize: `${progressVal}% 100%` }}
                  />
                </div>
                {errors.progress && <div className="text-danger small mt-1">{errors.progress}</div>}
              </div>

              {/* Due Date */}
              <div className="col-12 col-sm-6">
                <label htmlFor="due_date" className="form-label text-secondary fw-semibold">Due Date</label>
                <input
                  type="date"
                  className={`form-control ${errors.due_date ? 'is-invalid border-danger' : ''}`}
                  id="due_date"
                  name="due_date"
                  value={formData.due_date}
                  min={todayStr}
                  onChange={handleChange}
                  required
                />
                {errors.due_date && <div className="invalid-feedback">{errors.due_date}</div>}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary-custom w-100 py-3"
              disabled={submitting}
              id="btn-submit-add-task"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Saving Task...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>Create New Task
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTask;
