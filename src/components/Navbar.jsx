import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="ks-navbar">
      <div className="ks-logo">
        🌿 Karbon<span>Shrunkhala</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user && (
          <>
            <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>
              {user.displayName}
            </span>
            <span className="ks-role-badge">{user.role}</span>
            <button className="ks-logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
