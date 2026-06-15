import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Pizza, User, Mail, Lock, Shield, Loader } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // defaults to user
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [devVerifyUrl, setDevVerifyUrl] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    setDevVerifyUrl('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setMessage(data.message);
      if (data.verificationToken) {
        setDevVerifyUrl(`/verify-email?token=${data.verificationToken}`);
      }
      // clear form
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <Pizza size={32} color="#ff6b35" />
            <span>Pizzaro</span>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Create your account to start ordering delicious custom pizzas</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && (
          <div className="alert alert-success" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <span>{message}</span>
            {devVerifyUrl && (
              <Link to={devVerifyUrl} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem', textDecoration: 'none', background: 'var(--primary)' }}>
                Verify Email Instantly (Dev Shortcut)
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} color="#a4b0be" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                required
                className="form-input"
                style={{ width: '100%', paddingLeft: '48px' }}
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#a4b0be" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                required
                className="form-input"
                style={{ width: '100%', paddingLeft: '48px' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#a4b0be" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                required
                className="form-input"
                style={{ width: '100%', paddingLeft: '48px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Register As</label>
            <div style={{ display: 'flex', gap: '15px', marginTop: '5px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={role === 'user'}
                  onChange={() => setRole('user')}
                  style={{ accentColor: 'var(--primary)' }}
                />
                User
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="role"
                  value="admin"
                  checked={role === 'admin'}
                  onChange={() => setRole('admin')}
                  style={{ accentColor: 'var(--primary)' }}
                />
                Admin
              </label>
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            {loading ? <Loader className="pulse-dot" size={20} /> : 'Create Account'}
          </button>
        </form>

        <div className="auth-links" style={{ justifyContent: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Already have an account? <Link to="/login" className="auth-link">Sign In</Link></span>
        </div>
      </div>
    </div>
  );
}
