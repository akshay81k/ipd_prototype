import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useProjects } from '../context/ProjectContext';
import { CREDITS_PER_MONTH, MONITORING_LOCATIONS, getStatusBadge } from '../utils/mockData';

export default function AdminDashboard() {
  const { projects, updateProject } = useProjects();
  const [toast, setToast] = useState('');

  const verified = projects.filter(p => p.status === 'Credits Issued');
  const pending = projects.filter(p => p.status === 'Pending' || p.status === 'IPFS Stored');
  const totalCredits = projects.reduce((s, p) => s + (p.credits || 0), 0);
  const totalCarbon = projects.reduce((s, p) => s + (p.area || 0) * 12.4, 0);
  const ngoUsers = [...new Set(projects.map(p => p.ngoUser).filter(Boolean))].length;

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 4000); };

  const handleApprove = (p) => {
    updateProject(p.id, {
      status: 'Credits Issued',
      verifiedDate: new Date().toISOString().slice(0, 10),
      ndvi: 0.62,
    });
    showToast(`✅ Project "${p.name}" approved — credits issued.`);
  };

  const handleReject = (p) => {
    updateProject(p.id, { status: 'Pending' });
    showToast(`⚠️ Project "${p.name}" rejected.`);
  };

  const stats = [
    { label: 'Total Projects', value: projects.length, icon: '📁' },
    { label: 'Projects Verified', value: verified.length, icon: '✅' },
    { label: 'Total Credits Issued', value: totalCredits.toLocaleString(), icon: '🪙' },
    { label: 'Carbon Sequestered (t)', value: totalCarbon.toFixed(0), icon: '🌿' },
    { label: 'Active NGOs', value: ngoUsers, icon: '🏢' },
  ];

  return (
    <div>
      {toast && (
        <div className="ks-toast success">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <span>{toast}</span>
            <button onClick={() => setToast('')} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>✕</button>
          </div>
        </div>
      )}

      <div className="page-heading">🏛️ NCCR Admin Dashboard</div>
      <div className="page-sub">National Carbon Credit Registry — System Overview</div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div style={{ fontSize: '1.4rem' }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Bar Chart */}
        <div className="ks-card" style={{ margin: 0 }}>
          <div className="ks-card-title"><span className="icon">📊</span> Credits Issued per Month (2024)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CREDITS_PER_MONTH} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="credits" name="Credits Issued" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monitoring Locations */}
        <div className="ks-card" style={{ margin: 0 }}>
          <div className="ks-card-title"><span className="icon">🛰️</span> Active Monitoring Locations</div>
          {MONITORING_LOCATIONS.map(loc => (
            <div key={loc.name} style={{
              padding: '0.75rem', borderRadius: 8, border: '1px solid #e5e7eb',
              marginBottom: '0.6rem', background: '#f9fafb'
            }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{loc.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.4rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>NDVI: <strong>{loc.ndvi}</strong></span>
                <span className={`loc-badge ${loc.status.toLowerCase()}`}>{loc.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Approvals */}
      {pending.length > 0 && (
        <div className="ks-card">
          <div className="ks-card-title"><span className="icon">⏳</span> Pending Approvals ({pending.length})</div>
          <table className="table ks-table mb-0">
            <thead>
              <tr><th>ID</th><th>Name</th><th>NGO</th><th>Location</th><th>Ecosystem</th><th>Area</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {pending.map(p => (
                <tr key={p.id}>
                  <td><code style={{ fontSize: '0.72rem' }}>{p.id}</code></td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ fontSize: '0.8rem' }}>{p.ngoUser || 'ngo'}</td>
                  <td style={{ fontSize: '0.8rem' }}>{p.location}</td>
                  <td><span className="ecosystem-tag">{p.ecosystem}</span></td>
                  <td>{p.area} ha</td>
                  <td><span className={`badge bg-${getStatusBadge(p.status)}`}>{p.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button onClick={() => handleApprove(p)}
                        style={{ padding: '0.25rem 0.7rem', background: '#16a34a', color: 'white', border: 'none', borderRadius: 5, fontSize: '0.72rem', cursor: 'pointer' }}>
                        Approve
                      </button>
                      <button onClick={() => handleReject(p)}
                        style={{ padding: '0.25rem 0.7rem', background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: 5, fontSize: '0.72rem', cursor: 'pointer' }}>
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Projects */}
      <div className="ks-card">
        <div className="ks-card-title"><span className="icon">📋</span> All Projects Registry ({projects.length})</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table ks-table mb-0">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Location</th><th>Ecosystem</th><th>Area</th><th>Credits</th><th>Status</th><th>IPFS Hash</th></tr>
            </thead>
            <tbody>
              {projects.map(p => (
                <tr key={p.id}>
                  <td><code style={{ fontSize: '0.72rem' }}>{p.id}</code></td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ fontSize: '0.8rem' }}>{p.location}</td>
                  <td><span className="ecosystem-tag">{p.ecosystem}</span></td>
                  <td>{p.area} ha</td>
                  <td style={{ fontWeight: 600, color: '#16a34a' }}>{p.credits || 0}</td>
                  <td><span className={`badge bg-${getStatusBadge(p.status)}`}>{p.status}</span></td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: '#6b7280' }}>
                      {p.ipfsHash ? p.ipfsHash.slice(0, 14) + '…' : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
