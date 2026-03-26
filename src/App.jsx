import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import Login from './pages/Login';
import NGODashboard from './pages/NGODashboard';
import VerifierDashboard from './pages/VerifierDashboard';
import CorporateDashboard from './pages/CorporateDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Navbar from './components/Navbar';

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/login" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  const dashboardRoute = () => {
    if (!user) return '/login';
    if (user.role === 'NGO') return '/ngo';
    if (user.role === 'Verifier') return '/verifier';
    if (user.role === 'Corporate') return '/corporate';
    if (user.role === 'Admin') return '/admin';
    return '/login';
  };

  return (
    <>
      {user && <Navbar />}
      <div className={user ? 'main-content' : ''}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to={dashboardRoute()} />} />
          <Route path="/ngo" element={
            <ProtectedRoute allowedRole="NGO"><NGODashboard /></ProtectedRoute>
          } />
          <Route path="/verifier" element={
            <ProtectedRoute allowedRole="Verifier"><VerifierDashboard /></ProtectedRoute>
          } />
          <Route path="/corporate" element={
            <ProtectedRoute allowedRole="Corporate"><CorporateDashboard /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute allowedRole="Admin"><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to={dashboardRoute()} />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ProjectProvider>
    </AuthProvider>
  );
}
