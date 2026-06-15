import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Pizza, LogOut, Shield } from 'lucide-react';

// Import Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import VerifyEmail from './components/Auth/VerifyEmail';
import ForgotPassword from './components/Auth/ForgotPassword';
import UserDashboard from './components/User/UserDashboard';
import PizzaBuilder from './components/User/PizzaBuilder';
import AdminDashboard from './components/Admin/AdminDashboard';

function Navigation({ auth, handleLogout }) {
  const navigate = useNavigate();

  if (!auth) return null;

  return (
    <header className="app-header">
      <div className="nav-container">
        <Link to={auth.role === 'admin' ? '/admin' : '/dashboard'} className="nav-logo">
          <Pizza size={26} color="#ff6b35" />
          <span>Pizzaro{auth.role === 'admin' && <span style={{ fontSize: '0.8rem', verticalAlign: 'middle', marginLeft: '6px', background: 'var(--danger)', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>ADMIN</span>}</span>
        </Link>

        <div className="nav-menu">
          <div className="nav-user-info">
            Welcome, <strong>{auth.name}</strong>
          </div>
          <button onClick={() => { handleLogout(); navigate('/login'); }} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [auth, setAuth] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setAuth({ token, ...user });
      } catch (e) {
        localStorage.clear();
      }
    }
    setCheckingAuth(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(null);
  };

  if (checkingAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Initializing secure Pizza Application...</p>
      </div>
    );
  }

  return (
    <Router>
      <Navigation auth={auth} handleLogout={handleLogout} />
      <main style={{ minHeight: 'calc(100vh - 80px)' }}>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={!auth ? <Login setAuth={setAuth} /> : <Navigate to={auth.role === 'admin' ? '/admin' : '/dashboard'} />} />
          <Route path="/register" element={!auth ? <Register /> : <Navigate to={auth.role === 'admin' ? '/admin' : '/dashboard'} />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ForgotPassword />} />

          {/* User Protected Routes */}
          <Route path="/dashboard" element={auth && auth.role === 'user' ? <UserDashboard /> : <Navigate to="/login" />} />
          <Route path="/builder" element={auth && auth.role === 'user' ? <PizzaBuilder /> : <Navigate to="/login" />} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={auth && auth.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to={auth ? (auth.role === 'admin' ? '/admin' : '/dashboard') : '/login'} />} />
        </Routes>
      </main>
    </Router>
  );
}
