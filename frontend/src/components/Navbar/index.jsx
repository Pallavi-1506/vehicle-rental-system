import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CarFront, Menu, X, User } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled glass-panel' : ''}`}>
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <CarFront size={28} className="logo-icon" />
          <span>Drive<span className="logo-accent">X</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-links desktop-only">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/fleet" className={`nav-link ${location.pathname === '/fleet' ? 'active' : ''}`}>Our Fleet</Link>
          <Link to="/login" className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}>Find Booking</Link>
          <Link to="/dashboard" className="nav-link profile-link">
            <User size={18} />
            Dashboard
          </Link>
          <Link to="/admin" className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}>Admin</Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="mobile-menu-btn mobile-only"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mobile-menu glass-panel">
            <Link to="/" className="nav-link" onClick={closeMenu}>Home</Link>
            <Link to="/fleet" className="nav-link" onClick={closeMenu}>Our Fleet</Link>
            <Link to="/login" className="nav-link" onClick={closeMenu}>Find Booking</Link>
            <Link to="/dashboard" className="nav-link" onClick={closeMenu}>Dashboard</Link>
            <Link to="/admin" className="nav-link" onClick={closeMenu}>Admin Login</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;