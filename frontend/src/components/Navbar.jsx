import React from 'react';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-secondary py-3 mb-4 border-bottom border-secondary sticky-top" style={{ backgroundColor: '#0b0f19' }}>
      <div className="container">
        <NavLink className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span className="fs-3 fw-bold brand-font text-success">⚡ SmartProject</span>
        </NavLink>
        
        <button 
          className="navbar-toggler border-0" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav" 
          aria-controls="navbarNav" 
          aria-expanded="false" 
          aria-label="Toggle navigation"
          id="btn-navbar-toggler"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav gap-2 mt-3 mt-lg-0">
            <li className="nav-item">
              <NavLink 
                to="/" 
                className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}
                id="link-nav-dashboard"
              >
                <i className="bi bi-grid-1x2-fill me-2"></i>Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink 
                to="/add" 
                className={({ isActive }) => `nav-link-custom ${isActive ? 'active' : ''}`}
                id="link-nav-add-task"
              >
                <i className="bi bi-plus-circle-fill me-2"></i>Add Task
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
