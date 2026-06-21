// src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  
  // Kiểm tra xem có user không
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = async () => {
    // Gọi API logout để xóa cookie ở server
    await fetch('http://localhost:5000/api/v1/auth/logout', { credentials: 'include' });
    // Xóa user ở local
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="logo">:kanban</div>
      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/workspace">Workspace</Link>
        <Link to="#support">Support</Link>
        <Link to="#contact">Contact</Link>
      </nav>

      <div className="auth-buttons">
        {user ? (
          /* NẾU ĐÃ LOGIN: Hiện Avatar và nút Logout */
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-700">{user.name}</span>
            <img 
              src={user.avatar || '/default-avatar.png'} 
              alt="Avatar" 
              className="w-9 h-9 rounded-full border border-slate-200 cursor-pointer"
            />
            <button 
              onClick={handleLogout}
              className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full font-bold"
            >
              Logout
            </button>
          </div>
        ) : (
          /* NẾU CHƯA LOGIN: Hiện 2 nút cũ */
          <>
            <Link to="/login" className="btn-signin">Sign In</Link>
            <Link to="/register" className="btn-signup">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  );
}