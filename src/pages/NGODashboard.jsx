import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, useMapEvents, Polygon, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import { generateIPFSHash, generateTxHash, getStatusBadge } from '../utils/mockData';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const STEPS = ['Submitted', 'IPFS Stored', 'NDVI Verified', 'Credits Issued'];

function statusToStep(status) {
  if (status === 'Pending') return 0;
  if (status === 'IPFS Stored') return 1;
  if (status === 'Verified') return 2;
  if (status === 'Credits Issued') return 3;
  return 0;
}

function Stepper({ status }) {
  const current = statusToStep(status);
  return (
    <div className="stepper" style={{ padding: '0.5rem 0' }}>
      {STEPS.map((label, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div className={`step-line ${i <= current ? 'done' : ''}`} />}
          <div className={`step ${i < current ? 'done' : i === current ? 'active' : ''}`}>
            <div className="step-circle">{i < current ? '✓' : i + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

function MapClickHandler({ onClick }) {
  useMapEvents({ click(e) { onClick(e.latlng); } });
  return null;
}

function BoundaryMap({ points, setPoints }) {
  return (
    <MapContainer
      center={[19.98, 72.76]}
      zoom={12}
      className="map-container"
      style={{ height: '280px' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      <MapClickHandler onClick={(latlng) => setPoints(prev => [...prev, [latlng.lat, latlng.lng]])} />
      {points.length >= 3 && <Polygon positions={points} color="#16a34a" />}
      {points.map((pt, i) => <Marker key={i} position={pt} />)}
    </MapContainer>
  );
}

export default function NGODashboard() {
  const { user } = useAuth();
  const { projects, addProject } = useProjects();
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [mapPoints, setMapPoints] = useState([]);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [form, setForm] = useState({
    name: '', location: '', ecosystem: 'Mangrove', area: '', startDate: ''
  });

  const myProjects = projects.filter(p => !p.ngoUser || p.ngoUser === user?.username);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ipfsHash = generateIPFSHash();
    const txHash = generateTxHash();
    const id = 'PRJ-' + Date.now().toString().slice(-6);
    const newProject = {
      id,
      name: form.name,
      location: form.location,
      ecosystem: form.ecosystem,
      area: parseFloat(form.area),
      date: form.startDate,
      status: 'IPFS Stored',
      ipfsHash,
      txHash,
      credits: Math.round(parseFloat(form.area) * 12.4),
      price: 850,
      verifiedDate: '',
      ndvi: 0,
      ngoUser: user?.username,
      boundary: mapPoints.length >= 3 ? mapPoints : null,
    };
    addProject(newProject);
    setSuccessMsg(`Project registered on IPFS: ${ipfsHash} | Blockchain TX: ${txHash}`);
    setForm({ name: '', location: '', ecosystem: 'Mangrove', area: '', startDate: '' });
    setMapPoints([]);
    setPhotoPreview(null);
    setShowForm(false);
    setTimeout(() => setSuccessMsg(''), 10000);
  };

  return (
    <div>
      <div className="page-heading">🌱 NGO Dashboard</div>
      <div className="page-sub">Manage your blue carbon project registrations</div>

      {successMsg && (
        <div className="success-banner mb-3">
          <strong>✅ Success!</strong><br />
          <div className="hash-box" style={{ marginTop: '0.5rem' }}>{successMsg}</div>
        </div>
      )}

      {/* Register Button */}
      {!showForm && (
        <button className="btn-ks-primary mb-3" onClick={() => setShowForm(true)}>
          + Register New Project
        </button>
      )}

      {/* Registration Form */}
      {showForm && (
        <div className="ks-card">
          <div className="ks-card-title">
            <span className="icon">📋</span> Register New Blue Carbon Project
          </div>
          <form onSubmit={handleSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label">Project Name *</label>
                <input className="form-control" required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Vadhvan Mangrove Restoration" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Location *</label>
                <input className="form-control" required value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Vadhvan, Palghar, Maharashtra" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Ecosystem Type *</label>
                <select className="form-select" value={form.ecosystem}
                  onChange={e => setForm({ ...form, ecosystem: e.target.value })}>
                  <option>Mangrove</option>
                  <option>Seagrass</option>
                  <option>Salt Marsh</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">Area (Hectares) *</label>
                <input className="form-control" type="number" min="1" required
                  value={form.area} onChange={e => setForm({ ...form, area: e.target.value })}
                  placeholder="e.g. 45" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Project Start Date *</label>
                <input className="form-control" type="date" required
                  value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Upload Field Photo</label>
                <input className="form-control" type="file" accept="image/*" onChange={handlePhoto} />
                {photoPreview && <img className="photo-preview" src={photoPreview} alt="preview" />}
              </div>
              <div className="col-md-6">
                <label className="form-label">Draw Project Boundary</label>
                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.4rem' }}>
                  Click on the map to place polygon vertices ({mapPoints.length} points)
                  {mapPoints.length >= 3 && <span style={{ color: '#16a34a' }}> — Polygon ready ✓</span>}
                </div>
                <BoundaryMap points={mapPoints} setPoints={setMapPoints} />
                {mapPoints.length > 0 && (
                  <button type="button" onClick={() => setMapPoints([])}
                    style={{ fontSize: '0.72rem', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', marginTop: '0.3rem' }}>
                    Clear points
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn-ks-primary">Submit & Register on Blockchain</button>
              <button type="button" className="btn-ks-danger" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* My Projects Table */}
      <div className="ks-card">
        <div className="ks-card-title"><span className="icon">📁</span> My Projects ({myProjects.length})</div>
        {myProjects.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No projects registered yet. Click "Register New Project" to begin.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table ks-table mb-0">
              <thead>
                <tr>
                  <th>Project ID</th><th>Name</th><th>Location</th>
                  <th>Area (ha)</th><th>Ecosystem</th><th>Status</th>
                  <th>IPFS Hash</th><th>Date</th><th>Track</th>
                </tr>
              </thead>
              <tbody>
                {myProjects.map(p => (
                  <tr key={p.id}>
                    <td><code style={{ fontSize: '0.75rem' }}>{p.id}</code></td>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.location}</td>
                    <td>{p.area}</td>
                    <td><span className="ecosystem-tag">{p.ecosystem}</span></td>
                    <td>
                      <span className={`badge bg-${getStatusBadge(p.status)}`}>{p.status}</span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: '#6b7280' }}>
                        {p.ipfsHash ? p.ipfsHash.slice(0, 16) + '…' : '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{p.date}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-success"
                        style={{ fontSize: '0.72rem' }}
                        onClick={() => setSelectedProject(selectedProject?.id === p.id ? null : p)}>
                        {selectedProject?.id === p.id ? 'Hide' : 'Track'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stepper for selected project */}
      {selectedProject && (
        <div className="ks-card">
          <div className="ks-card-title">
            <span className="icon">📍</span> Project Status Tracker — {selectedProject.name}
          </div>
          <Stepper status={selectedProject.status} />
          <div style={{ marginTop: '1rem', fontSize: '0.82rem', color: '#6b7280' }}>
            Current Stage: <strong style={{ color: '#16a34a' }}>{selectedProject.status}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
