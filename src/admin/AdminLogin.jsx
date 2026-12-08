import React, { useState } from 'react';
import './Admin.css';

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setErrorMsg('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMsg(data.error || 'Authentication failed. Please verify credentials.');
        setIsLoading(false);
        return;
      }

      onLoginSuccess({ user: data.user, token: data.token });
    } catch (err) {
      setErrorMsg('Network or server error. Please ensure the server is running.');
      setIsLoading(false);
    }
  };

  return (
    <main className="pv-admin-login-wrapper" id="main-content">
      <div className="pv-admin-login-card">
        {/* Brand Header */}
        <div className="pv-admin-login-header">
          <div className="pv-admin-brand-pill">
            <span className="pill-dot" />
            <span>PAUSE &amp; VIBE &bull; SECURE CONCIERGE</span>
          </div>
          <h1 className="pv-admin-login-title">Administration Sanctuary</h1>
          <p className="pv-admin-login-subtitle">
            Sign in with verified practitioner or administrative credentials to access the studio control center.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="pv-admin-error-box" role="alert">
            <span className="error-icon">&#9888;</span>
            <div className="error-content">
              <strong>Access Denied:</strong>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form className="pv-admin-login-form" onSubmit={handleSubmit} noValidate>
          <div className="pv-admin-input-group">
            <label htmlFor="admin-username">Username or Administrative Email</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">&#128100;</span>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                placeholder="e.g., admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          </div>

          <div className="pv-admin-input-group">
            <label htmlFor="admin-password">Administrator Password</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">&#128274;</span>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="pv-admin-login-btn"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="loading-spinner-row">
                <span className="btn-spinner" />
                <span>Authenticating Secure Session...</span>
              </span>
            ) : (
              'Enter Admin Sanctuary →'
            )}
          </button>
        </form>

        {/* Security Disclosures */}
        <div className="pv-admin-login-footer">
          <div className="security-shield-note">
            <span className="shield-icon">&#128737;</span>
            <span>Protected by hardened password hashing, 256-bit cryptographic sessions, and rate-limited intrusion prevention.</span>
          </div>
        </div>
      </div>
    </main>
  );
}
