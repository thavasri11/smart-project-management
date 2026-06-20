import React from 'react';

const Spinner = () => {
  return (
    <div className="d-flex justify-content-center align-items-center py-5 my-5" id="loader-spinner">
      <div className="spinner-border text-success" role="status" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
};

export default Spinner;
