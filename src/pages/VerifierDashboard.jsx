import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, Legend, ResponsiveContainer
} from 'recharts';
import { useProjects } from '../context/ProjectContext';
import { generateTxHash, NDVI_MONTHLY } from '../utils/mockData';

function Toast({ msg, type, onClose }) {
  return (
    <div className={`ks-toast ${type}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '1rem' }}>
        <span>{msg}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}>✕</button>
      </div>
    </div>
  );
}

export default function VerifierDashboard() {
  const { projects, updateProject } = useProjects();
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);

  const pending = projects.filter(p => p.status === 'IPFS Stored' || p.status === 'Pending');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 7000);
  };

  const handleApprove = (project) => {
    const tx = generateTxHash();
    const credits = Math.round(project.area * 12.4);
    updateProject(project.id, {
      status: 'Credits Issued',
      txHash: tx,
      credits,
      verifiedDate: new Date().toISOString().slice(0, 10),
      ndvi: 0.62,
      price: 850,
    });
    showToast(
      `✅ Smart contract triggered — ${credits} carbon credits minted on Polygon Amoy Testnet | TX: ${tx.slice(0, 20)}…`,
      'success'
    );
    setSelected(null);
  };

  const handleReject = (project) => {
    updateProject(project.id, { status: 'Pending' });
    showToast('⚠️ Project rejected — Field audit requested. Status reset to Pending.', 'danger');
    setSelected(null);
  };

  const biomass = selected ? (selected.area * 12.4).toFixed(1) : 0;

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-heading">🔬 Verifier Dashboard</div>
      <div className="page-sub">Review satellite NDVI data and approve carbon credit issuance</div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 2fr' : '1fr', gap: '1.5rem' }}>
        {/* Pending projects list */}
        <div className="ks-card" style={{ margin: 0 }}>
          <div className="ks-card-title"><span className="icon">📋</span> Pending Verification ({pending.length})</div>
          {pending.length === 0 ? (
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No projects pending verification.</p>
          ) : (
            pending.map(p => (
              <div key={p.id}
                onClick={() => setSelected(selected?.id === p.id ? null : p)}
                style={{
                  padding: '0.85rem 1rem', border: '1px solid',
                  borderColor: selected?.id === p.id ? '#16a34a' : '#e5e7eb',
                  borderRadius: '8px', marginBottom: '0.6rem', cursor: 'pointer',
                  background: selected?.id === p.id ? '#f0fdf4' : '#fff',
                  transition: 'all 0.2s'
                }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.2rem' }}>
                  📍 {p.location} &nbsp;·&nbsp; 🌿 {p.ecosystem} &nbsp;·&nbsp; {p.area} ha
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                  Submitted: {p.date}
                </div>
              </div>
            ))
          )}
        </div>

        {/* NDVI Verification Panel */}
        {selected && (
          <div className="ks-card" style={{ margin: 0 }}>
            <div className="ks-card-title">
              <span className="icon">📈</span> NDVI Verification — {selected.name}
            </div>

            {/* Chart */}
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={NDVI_MONTHLY} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 1]} tickCount={6} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => val.toFixed(3)} />
                <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                <ReferenceLine y={0.45} stroke="#16a34a" strokeDasharray="6 3"
                  label={{ value: 'Threshold 0.45', position: 'insideTopRight', fontSize: 10, fill: '#16a34a' }} />
                <Line type="monotone" dataKey="baseline" name="Baseline NDVI"
                  stroke="#9ca3af" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="current" name="Current NDVI"
                  stroke="#16a34a" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>

            {/* Stats */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem', marginBottom: '1rem' }}>
              <div className="ndvi-stat">
                <div className="val">0.38</div>
                <div className="lbl">Baseline NDVI</div>
              </div>
              <div className="ndvi-stat">
                <div className="val green">0.62</div>
                <div className="lbl">Current NDVI</div>
              </div>
              <div className="ndvi-stat">
                <div className="val green">+0.24</div>
                <div className="lbl">NDVI Delta</div>
              </div>
              <div className="ndvi-stat" style={{ minWidth: '160px' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#16a34a' }}>✅ Growth Confirmed</div>
                <div className="lbl">Threshold Exceeded</div>
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '1rem', lineHeight: 1.8 }}>
              <div>🛰️ <strong>Satellite Source:</strong> Sentinel-2 via Google Earth Engine</div>
              <div>🌿 <strong>Biomass Increase Estimate:</strong> <strong style={{ color: '#16a34a' }}>{biomass} tonnes CO₂</strong> ({selected.area} ha × 12.4)</div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-ks-primary" onClick={() => handleApprove(selected)}>
                ✅ Approve & Issue Credits
              </button>
              <button className="btn-ks-danger" onClick={() => handleReject(selected)}>
                ❌ Reject — Request Field Audit
              </button>
            </div>
          </div>
        )}
      </div>

      {/* All projects summary */}
      <div className="ks-card" style={{ marginTop: '1.5rem' }}>
        <div className="ks-card-title"><span className="icon">📊</span> All Projects Overview</div>
        <table className="table ks-table mb-0">
          <thead>
            <tr><th>ID</th><th>Name</th><th>Ecosystem</th><th>Area (ha)</th><th>Status</th><th>Verified Date</th></tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id}>
                <td><code style={{ fontSize: '0.72rem' }}>{p.id}</code></td>
                <td>{p.name}</td>
                <td><span className="ecosystem-tag">{p.ecosystem}</span></td>
                <td>{p.area}</td>
                <td><span className={`badge bg-${p.status === 'Credits Issued' ? 'success' : p.status === 'Pending' ? 'warning' : 'info'}`}>{p.status}</span></td>
                <td style={{ fontSize: '0.8rem' }}>{p.verifiedDate || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
