import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">Components' Sherlock</span>
        </Link>
        
        <div className="navbar-menu">
          <Link 
            to="/" 
            className={`navbar-link ${isActive('/') ? 'active' : ''}`}
          >
            Home
          </Link>
          {/* Classify BRD removed - to be added later with correct functionality */}
          <Link 
            to="/find-component" 
            className={`navbar-link ${isActive('/find-component') ? 'active' : ''}`}
          >
            Find Component
          </Link>
          <Link 
            to="/add-component" 
            className={`navbar-link ${isActive('/add-component') ? 'active' : ''}`}
          >
            Add Component
          </Link>
          <Link 
            to="/components-gallery" 
            className={`navbar-link ${isActive('/components-gallery') ? 'active' : ''}`}
          >
            Components Gallery
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
