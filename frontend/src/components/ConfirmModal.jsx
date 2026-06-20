import React, { useEffect } from 'react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Delete', confirmClass = 'danger' }) => {
  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="confirm-modal-overlay"
      onClick={onCancel}
      id="confirm-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        className="confirm-modal-box"
        onClick={(e) => e.stopPropagation()}
        id="confirm-modal-box"
      >
        {/* Icon */}
        <div className={`confirm-modal-icon confirm-modal-icon-${confirmClass}`}>
          <i className="bi bi-exclamation-triangle-fill"></i>
        </div>

        {/* Content */}
        <h5 className="confirm-modal-title fw-bold" id="confirm-modal-title">
          {title || 'Are you sure?'}
        </h5>
        <p className="confirm-modal-message text-secondary">
          {message || 'This action cannot be undone.'}
        </p>

        {/* Buttons */}
        <div className="confirm-modal-actions">
          <button
            className="btn btn-secondary-custom flex-grow-1"
            onClick={onCancel}
            id="confirm-modal-cancel-btn"
          >
            Cancel
          </button>
          <button
            className={`btn btn-danger-custom flex-grow-1`}
            onClick={onConfirm}
            id="confirm-modal-confirm-btn"
          >
            <i className="bi bi-trash3-fill me-2"></i>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
