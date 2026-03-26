import React, { useState } from 'react';
import { useProjects } from '../context/ProjectContext';
import { generateTxHash, generateCertId, formatINR } from '../utils/mockData';

function Toast({ msg, onClose }) {
  return (
    <div className="ks-toast success">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
        <span>{msg}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>✕</button>
      </div>
    </div>
  );
}

function ESGCertificate({ cert }) {
  const handlePrint = () => window.print();
  return (
    <div style={{ marginTop: '1.25rem' }}>
      <div className="esg-cert" id="esg-cert-printable">
        <div className="esg-cert-title">🌿 ESG Carbon Retirement Certificate</div>
        {[
          ['Certificate ID', cert.certId],
          ['Company', 'Corporate Buyer'],
          ['Credits Retired', `${cert.credits} tCO₂e`],
          ['Linked Project', cert.project],
          ['GPS Location', 'Vadhvan, Palghar (19.98°N, 72.76°E)'],
          ['Verified By', 'KarbonShrunkhala NDVI Engine'],
          ['Registry', 'NCCR Blockchain Registry — Polygon Amoy'],
          ['Date', new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })],
        ].map(([label, value]) => (
          <div className="esg-cert-row" key={label}>
            <span className="label">{label}</span>
            <span className="value">{value}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <div className="qr-placeholder">Scan to verify on blockchain</div>
        </div>
      </div>
      <button className="btn-ks-primary mt-3" onClick={handlePrint} style={{ fontSize: '0.82rem' }}>
        📄 Download ESG Certificate (PDF)
      </button>
    </div>
  );
}

function BuyModal({ project, onClose }) {
  const [qty, setQty] = useState(1);
  const [cert, setCert] = useState(null);
  const [tx, setTx] = useState('');
  const [step, setStep] = useState(1); // 1: form, 2: confirmed

  const total = qty * project.price;

  const handleConfirm = () => {
    const txHash = generateTxHash();
    const certId = generateCertId();
    setTx(txHash);
    setCert({ certId, credits: qty, project: project.name, tx: txHash });
    setStep(2);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000
    }}>
      <div style={{
        background: '#fff', borderRadius: '12px', padding: '2rem',
        width: '520px', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 8px 40px rgba(0,0,0,0.18)'
      }}>
        {step === 1 && (
          <>
            <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
              🛒 Buy Carbon Credits — {project.name}
            </div>
            <div className="mb-3" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              Ecosystem: {project.ecosystem} &nbsp;·&nbsp; Location: {project.location}
            </div>
            <div className="mb-3">
              <label className="form-label">Credits to Buy (max {project.credits})</label>
              <input type="number" className="form-control" min={1} max={project.credits}
                value={qty} onChange={e => setQty(Math.min(project.credits, Math.max(1, parseInt(e.target.value) || 1)))} />
            </div>
            <div style={{ background: '#f9fafb', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Price per credit</span><span>{formatINR(project.price)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem' }}>
                <span>Credits</span><span>× {qty}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontWeight: 700, fontSize: '1rem', borderTop: '1px solid #e5e7eb', paddingTop: '0.5rem' }}>
                <span>Total</span><span style={{ color: '#16a34a' }}>{formatINR(total)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-ks-primary" onClick={handleConfirm}>
                ✅ Confirm Purchase & Retire Credits
              </button>
              <button className="btn-ks-danger" onClick={onClose}>Cancel</button>
            </div>
          </>
        )}

        {step === 2 && cert && (
          <>
            <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: '#16a34a' }}>
              🎉 Purchase Confirmed!
            </div>
            <div className="hash-box mb-2">
              Transaction submitted to Polygon Amoy:<br />{tx}
            </div>
            <div style={{ background: '#fef9c3', color: '#713f12', padding: '0.6rem 0.9rem', borderRadius: 7, fontSize: '0.8rem', marginBottom: '1rem' }}>
              🔒 Credits retired — cannot be resold (double-count prevention active)
            </div>
            <ESGCertificate cert={cert} />
            <button className="btn-ks-danger mt-3" onClick={onClose} style={{ marginTop: '1rem' }}>Close</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function CorporateDashboard() {
  const { projects } = useProjects();
  const [buyProject, setBuyProject] = useState(null);
  const [toast, setToast] = useState('');

  const available = projects.filter(p => p.status === 'Credits Issued' && p.credits > 0);

  return (
    <div>
      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
      {buyProject && <BuyModal project={buyProject} onClose={() => setBuyProject(null)} />}

      <div className="page-heading">🏢 Corporate Buyer Dashboard</div>
      <div className="page-sub">Browse verified carbon credit listings and retire credits for ESG compliance</div>

      <div className="ks-card">
        <div className="ks-card-title"><span className="icon">🌿</span> Available Carbon Credits Marketplace</div>

        {available.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No credits available yet. Verifier must approve projects first.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table ks-table mb-0">
              <thead>
                <tr>
                  <th>Project Name</th><th>Location</th><th>Ecosystem</th>
                  <th>Credits Available</th><th>Price / Credit</th><th>Verified Date</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {available.map(p => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td style={{ fontSize: '0.82rem' }}>{p.location}</td>
                    <td><span className="ecosystem-tag">{p.ecosystem}</span></td>
                    <td>
                      <span style={{ fontWeight: 700, color: '#16a34a' }}>{p.credits}</span>
                      <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}> tCO₂e</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatINR(p.price)}</td>
                    <td style={{ fontSize: '0.8rem' }}>{p.verifiedDate || '—'}</td>
                    <td>
                      <button className="btn-ks-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.85rem' }}
                        onClick={() => setBuyProject(p)}>
                        Buy Credits
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
        {[
          { icon: '🔗', title: 'Blockchain Verified', desc: 'Every credit is backed by an immutable Polygon Amoy smart contract transaction.' },
          { icon: '🛰️', title: 'Satellite MRV', desc: 'NDVI data from Sentinel-2 via Google Earth Engine confirms genuine carbon sequestration.' },
          { icon: '🔒', title: 'No Double Counting', desc: 'Credits are permanently retired on purchase — cryptographic proof prevents resale.' },
        ].map(c => (
          <div className="ks-card" key={c.title} style={{ margin: 0 }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{c.icon}</div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.35rem' }}>{c.title}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{c.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
