import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Pizza, CheckCircle, XCircle, Loader } from 'lucide-react';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  const token = searchParams.get('token');

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        setMessage('No verification token found in URL.');
        return;
      }

      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();

        if (res.ok) {
          setSuccess(true);
          setMessage(data.message);
        } else {
          setSuccess(false);
          setMessage(data.message || 'Verification failed');
        }
      } catch (err) {
        setSuccess(false);
        setMessage('Network error, please try again later.');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-logo" style={{ marginBottom: '30px' }}>
          <Pizza size={32} color="#ff6b35" />
          <span>Pizzaro</span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <Loader className="pulse-dot" size={40} color="var(--primary)" />
            <p>Verifying your email address...</p>
          </div>
        ) : (
          <div>
            {success ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                <CheckCircle size={56} color="var(--success)" />
                <h2>Email Verified!</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{message}</p>
                <Link to="/login" className="btn-primary" style={{ width: '100%', textDecoration: 'none' }}>Go to Sign In</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                <XCircle size={56} color="var(--danger)" />
                <h2>Verification Failed</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{message}</p>
                <Link to="/login" className="btn-secondary" style={{ width: '100%', textDecoration: 'none' }}>Back to Sign In</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
