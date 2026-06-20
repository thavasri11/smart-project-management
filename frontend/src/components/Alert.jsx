import React, { useEffect } from 'react';

const Alert = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div 
      className={`alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show border-0 shadow-lg mb-4`}
      role="alert"
      id="custom-toast-alert"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        background: type === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(34, 197, 94, 0.95)',
        color: type === 'error' ? '#fff' : '#0f172a',
        borderRadius: '12px',
        padding: '16px 24px',
        minWidth: '300px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
        animation: 'slideInRight 0.35s cubic-bezier(0.4, 0, 0.2, 1) both',
        backdropFilter: 'blur(8px)'
      }}
    >
      <div className="d-flex align-items-center gap-2">
        <i className={`bi ${type === 'error' ? 'bi-exclamation-octagon-fill' : 'bi-check-circle-fill'} fs-5`}></i>
        <div>{message}</div>
      </div>
      <button 
        type="button" 
        className={`btn-close ${type === 'error' ? 'btn-close-white' : ''}`} 
        onClick={onClose} 
        aria-label="Close"
        style={{ padding: '20px 24px' }}
      ></button>
    </div>
  );
};

export default Alert;
