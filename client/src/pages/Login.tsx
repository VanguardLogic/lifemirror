import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Login: React.FC = () => {
  const { isAuthenticated, loginWithEmail, loginAsGuest, isPreview } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      loginWithEmail(email.trim());
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="sidebar-logo" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
              <line x1="8" y1="15" x2="15" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="login-wordmark">LifeMirror</span>
        </div>

        <h1 className="login-title">Personal workspace</h1>
        <p className="login-subtitle">
          Track tasks, recurring bills, fitness logs, mood, and private notes in one place.
        </p>

        {isPreview && (
          <button
            type="button"
            className="btn-primary btn-full"
            onClick={loginAsGuest}
            style={{ marginBottom: '20px' }}
          >
            <span>Open interactive preview</span>
            <ArrowRight size={16} strokeWidth={1.75} />
          </button>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="modal-form-group" style={{ marginTop: 0 }}>
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="modal-form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className={isPreview ? 'btn-secondary btn-full' : 'btn-primary btn-full'} style={{ marginTop: '8px' }}>
            Sign in
          </button>
        </form>

        {!isPreview && (
          <button
            type="button"
            className="btn-secondary btn-full"
            onClick={loginAsGuest}
            style={{ marginTop: '12px' }}
          >
            Continue as guest
          </button>
        )}
      </div>
    </div>
  );
};

export default Login;
