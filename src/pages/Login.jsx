import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HARDCODED_USERS } from '../utils/mockData';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const u = HARDCODED_USERS[username.toLowerCase()];
    if (u && u.password === password) {
      login(username.toLowerCase(), u.role, u.displayName);
      const routes = { NGO: '/ngo', Verifier: '/verifier', Corporate: '/corporate', Admin: '/admin' };
      navigate(routes[u.role]);
    } else {
      setError('Invalid username or password.');
    }
  };

  const quickLogin = (user) => {
    setUsername(user);
    setPassword('demo');
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🌿 KarbonShrunkhala</div>
          <div className="login-subtitle">Blue Carbon Registry & MRV System</div>
        </div>

        <div className="login-hint">
          <strong>Demo credentials</strong> — all passwords: <code>demo</code><br />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
            {['ngo', 'verifier', 'corporate', 'admin'].map(u => (
              <button key={u} onClick={() => quickLogin(u)}
                style={{ padding: '2px 10px', borderRadius: '999px', border: '1px solid #86efac',
                  background: '#f0fdf4', color: '#14532d', fontSize: '0.75rem', cursor: 'pointer' }}>
                {u}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2" style={{ fontSize: '0.82rem' }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="ngo / verifier / corporate / admin"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="demo"
              required
            />
          </div>
          <button type="submit" className="btn-ks-primary w-100" style={{ width: '100%' }}>
            Sign In
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#9ca3af', marginTop: '1.5rem' }}>
          NCCR Prototype · Polygon Amoy Testnet Simulation
        </p>
      </div>
    </div>
  );
}
