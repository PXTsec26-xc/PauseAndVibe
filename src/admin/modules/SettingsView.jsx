import React, { useState, useEffect } from 'react';

export default function SettingsView({ token, onShowToast }) {
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const map = {};
        (data.settings || []).forEach(s => {
          map[s.key] = s.value;
        });
        setSettings(map);
      } else {
        onShowToast?.(data.error || 'Failed to fetch settings', 'error');
      }
    } catch (err) {
      onShowToast?.(`Error fetching settings: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('System settings saved successfully', 'success');
      } else {
        onShowToast?.(data.error || 'Failed to save settings', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const updateKey = (key, val) => {
    setSettings(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="pv-admin-module">
      <header className="pv-admin-module-header">
        <div>
          <h2 className="pv-admin-module-title">System Configuration &amp; Recovery</h2>
          <p className="pv-admin-module-desc">Manage system-level operational switches, security timeouts, and database recovery instructions.</p>
        </div>
        <div className="pv-admin-header-actions">
          <button className="pv-admin-btn pv-admin-btn-secondary" onClick={fetchSettings}>
            🔄 Reload
          </button>
          <button className="pv-admin-btn pv-admin-btn-primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : '💾 Save All Settings'}
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="pv-admin-card pv-admin-loading-state">
          <div className="pv-admin-spinner"></div>
          <p>Loading system configuration...</p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="pv-admin-settings-grid">
          {/* System Control Card */}
          <div className="pv-admin-card">
            <h3 className="pv-admin-card-title">Operational Switches</h3>
            <p className="pv-admin-card-subtitle">Control high-level platform status.</p>

            <div className="pv-admin-setting-item">
              <div>
                <strong>Maintenance Mode</strong>
                <p className="pv-admin-subtext">Temporarily directs seekers to an in-studio pause announcement screen.</p>
              </div>
              <button
                type="button"
                className={`pv-admin-toggle-switch ${settings.maintenance_mode === 'true' ? 'active' : ''}`}
                onClick={() => updateKey('maintenance_mode', settings.maintenance_mode === 'true' ? 'false' : 'true')}
              >
                <span className="pv-admin-toggle-slider" />
              </button>
            </div>

            {settings.maintenance_mode === 'true' && (
              <div className="pv-admin-alert pv-admin-alert-warning" style={{ marginTop: '1rem' }}>
                ⚠️ <strong>Maintenance Mode is currently ACTIVE.</strong> The public site will display a maintenance message to non-admin visitors.
              </div>
            )}
          </div>

          {/* Session Security Card */}
          <div className="pv-admin-card">
            <h3 className="pv-admin-card-title">Session &amp; Token Lifecycles</h3>
            <p className="pv-admin-card-subtitle">Enforce automatic expiration for administrative sessions.</p>

            <div className="pv-admin-form-group">
              <label className="pv-admin-label">Administrative Inactivity Timeout</label>
              <select
                className="pv-admin-select"
                value={settings.session_timeout_minutes || '60'}
                onChange={(e) => updateKey('session_timeout_minutes', e.target.value)}
              >
                <option value="15">15 Minutes (Strict Security)</option>
                <option value="30">30 Minutes (Recommended)</option>
                <option value="60">60 Minutes (Standard)</option>
                <option value="120">2 Hours</option>
                <option value="1440">24 Hours (Extended Session)</option>
              </select>
            </div>

            <div className="pv-admin-form-group">
              <label className="pv-admin-label">Rate Limiting Threshold</label>
              <input
                type="text"
                className="pv-admin-input"
                disabled
                value="5 failed attempts per 15-minute window"
              />
              <span className="pv-admin-subtext">Hardened in server kernel to defend against brute-force attacks.</span>
            </div>
          </div>

          {/* Database & Recovery Architecture Card */}
          <div className="pv-admin-card" style={{ gridColumn: '1 / -1' }}>
            <h3 className="pv-admin-card-title">Database &amp; Disaster Recovery Architecture</h3>
            <p className="pv-admin-card-subtitle">Technical specifications for data storage and recovery.</p>

            <div className="pv-admin-detail-grid" style={{ marginBottom: '1.2rem' }}>
              <div className="pv-admin-detail-field">
                <label>Database Engine</label>
                <div>Node.js 24 Native <code>node:sqlite</code> (DatabaseSync)</div>
              </div>
              <div className="pv-admin-detail-field">
                <label>Storage Path</label>
                <div><code>data/pause_and_vibe.db</code></div>
              </div>
              <div className="pv-admin-detail-field">
                <label>Journal Mode</label>
                <div>WAL (Write-Ahead Logging for atomic consistency)</div>
              </div>
              <div className="pv-admin-detail-field">
                <label>Backup Repository</label>
                <div><code>data/backup/</code> (Verified with SHA-256 digests)</div>
              </div>
            </div>

            <div className="pv-admin-alert pv-admin-alert-info">
              <div style={{ fontWeight: 600, marginBottom: '0.4rem' }}>
                🔒 Offline Password Recovery Instructions (Break-Glass Protocol)
              </div>
              <p className="pv-admin-text-sm">
                If the administrator password is ever forgotten, the studio owner with server filesystem access can run:
              </p>
              <pre className="pv-admin-code-block" style={{ margin: '0.5rem 0' }}>
                node scripts/recover-admin-password.cjs
              </pre>
              <p className="pv-admin-text-sm">
                This triggers an offline, zero-echo prompt on the host machine to reset credentials directly into SQLite with 12 bcrypt salt rounds without exposing passwords in terminal logs or command history.
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
