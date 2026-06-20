// src/components/Navbar.jsx
import React from 'react';
import { Link } from 'react-router-dom';   // ← import Link

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="logo">:kanban</div>
      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="#workspace">Workspace</Link>
        <Link to="#support">Support</Link>
        <Link to="#contact">Contact</Link>
      </nav>
      <div className="auth-buttons">
        <Link to="/login" className="btn-signin">Sign In</Link>  {/* ← chuyển sang /login */}
        <Link to="/register" className="btn-signup">Sign Up</Link>
      </div>
    </header>
  );
}