import React, { useState, useEffect } from 'react';

export default function SecurityView({ token, currentUser, onShowToast, onLogout }) {
  const [activeTab, setActiveTab] = useState('sessions');
  const [sessions, setSessions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loginAttempts, setLoginAttempts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [auditModuleFilter, setAuditModuleFilter] = useState('');
  const [sessionToRevoke, setSessionToRevoke] = useState(null);

  // Change Password State
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [isChangingPw, setIsChangingPw] = useState(false);

  const fetchSecurityData = async () => {
    setIsLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      const [sessRes, logsRes, attemptsRes] = await Promise.all([
        fetch('/api/admin/active-sessions', { headers }).then(r => r.json()).catch(() => ({ sessions: [] })),
        fetch(`/api/admin/audit-logs${auditModuleFilter ? `?module=${auditModuleFilter}` : ''}`, { headers }).then(r => r.json()).catch(() => ({ logs: [] })),
        fetch('/api/admin/login-history', { headers }).then(r => r.json()).catch(() => ({ attempts: [] }))
      ]);

      if (sessRes.success) setSessions(sessRes.sessions || []);
      if (logsRes.success) setAuditLogs(logsRes.logs || []);
      if (attemptsRes.success) setLoginAttempts(attemptsRes.attempts || []);
    } catch (err) {
      onShowToast?.(`Error fetching security telemetry: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, [token, auditModuleFilter]);

  const handleRevokeSession = async () => {
    if (!sessionToRevoke) return;
    try {
      const res = await fetch(`/api/admin/active-sessions/${sessionToRevoke.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Active session revoked immediately', 'success');
        setSessions(prev => prev.filter(s => s.id !== sessionToRevoke.id));
        setSessionToRevoke(null);
      } else {
        onShowToast?.(data.error || 'Failed to revoke session', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 12) {
      onShowToast?.('New password must be at least 12 characters long', 'error');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      onShowToast?.('New passwords do not match', 'error');
      return;
    }

    setIsChangingPw(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword
        })
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Password changed successfully! Please log in with your new credentials.', 'success');
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          onLogout?.();
        }, 1500);
      } else {
        onShowToast?.(data.error || 'Password update failed', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    } finally {
      setIsChangingPw(false);
    }
  };

  const handleExportAuditCSV = () => {
    const headers = ['ID', 'User ID', 'Username', 'Action', 'Module', 'IP Address', 'Timestamp', 'Details'];
    const rows = auditLogs.map(l => [
      l.id,
      l.user_id || 'N/A',
      `"${l.username}"`,
      `"${l.action}"`,
      `"${l.module}"`,
      `"${l.ip_address}"`,
      `"${l.created_at}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `pause_and_vibe_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast?.('Exported audit trail to CSV', 'success');
  };

  return (
    <div className="pv-admin-module">
      <header className="pv-admin-module-header">
        <div>
          <h2 className="pv-admin-module-title">Security, Sessions &amp; Audit Trail</h2>
          <p className="pv-admin-module-desc">Monitor real-time active sessions, enforce access controls, and review immutable audit logs.</p>
        </div>
        <div className="pv-admin-header-actions">
          <button className="pv-admin-btn pv-admin-btn-primary" onClick={fetchSecurityData}>
            🔄 Refresh Telemetry
          </button>
        </div>
      </header>

      {/* Security Tabs */}
      <div className="pv-admin-subtabs">
        <button
          className={`pv-admin-subtab-btn ${activeTab === 'sessions' ? 'active' : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          🔐 Active Sessions ({sessions.length})
        </button>
        <button
          className={`pv-admin-subtab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          📜 Audit Trail ({auditLogs.length})
        </button>
        <button
          className={`pv-admin-subtab-btn ${activeTab === 'logins' ? 'active' : ''}`}
          onClick={() => setActiveTab('logins')}
        >
          🛡️ Login History &amp; Brute-Force Monitor ({loginAttempts.length})
        </button>
        <button
          className={`pv-admin-subtab-btn ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          🔑 Change Password
        </button>
      </div>

      {/* Tab 1: Active Sessions */}
      {activeTab === 'sessions' && (
        <div className="pv-admin-card pv-admin-table-card">
          <div className="pv-admin-card-header">
            <div>
              <h3 className="pv-admin-card-title">Live Bearer Sessions</h3>
              <p className="pv-admin-card-subtitle">Active administrator sessions authorized by 256-bit cryptographic tokens.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="pv-admin-loading-state">
              <div className="pv-admin-spinner"></div>
              <p>Fetching active sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="pv-admin-empty-state">
              <span className="pv-admin-empty-icon">🔒</span>
              <h3>No other active sessions found</h3>
            </div>
          ) : (
            <div className="pv-admin-table-responsive">
              <table className="pv-admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>IP Address</th>
                    <th>User Agent / Device</th>
                    <th>Authenticated</th>
                    <th>Expires</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.username}</strong>
                        {s.full_name && <div className="pv-admin-subtext">{s.full_name}</div>}
                      </td>
                      <td>
                        <span className={`pv-admin-badge pv-admin-badge-${s.role}`}>
                          {s.role}
                        </span>
                      </td>
                      <td><code>{s.ip_address}</code></td>
                      <td style={{ maxWidth: '280px' }}>
                        <span className="pv-admin-text-sm" title={s.user_agent}>
                          {s.user_agent.length > 40 ? s.user_agent.slice(0, 40) + '...' : s.user_agent}
                        </span>
                      </td>
                      <td>
                        <span className="pv-admin-text-sm">{new Date(s.created_at).toLocaleTimeString()}</span>
                      </td>
                      <td>
                        <span className="pv-admin-text-sm pv-admin-text-muted">
                          {new Date(s.expires_at).toLocaleString()}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="pv-admin-btn-icon pv-admin-btn-icon-danger"
                          title="Revoke Session Immediately"
                          onClick={() => setSessionToRevoke(s)}
                        >
                          Revoke ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Audit Trail */}
      {activeTab === 'audit' && (
        <div>
          <div className="pv-admin-controls-bar">
            <div className="pv-admin-filter-group">
              <label className="pv-admin-filter-label">Filter Module:</label>
              <select
                className="pv-admin-select"
                value={auditModuleFilter}
                onChange={(e) => setAuditModuleFilter(e.target.value)}
              >
                <option value="">All Modules</option>
                <option value="AUTH">AUTH</option>
                <option value="SECURITY">SECURITY</option>
                <option value="CONTENT">CONTENT</option>
                <option value="USERS">USERS</option>
                <option value="SUPPORT">SUPPORT</option>
                <option value="TESTIMONIALS">TESTIMONIALS</option>
                <option value="SYSTEM">SYSTEM</option>
              </select>
            </div>
            <button className="pv-admin-btn pv-admin-btn-secondary" onClick={handleExportAuditCSV}>
              📥 Export Audit CSV
            </button>
          </div>

          <div className="pv-admin-card pv-admin-table-card">
            {isLoading ? (
              <div className="pv-admin-loading-state">
                <div className="pv-admin-spinner"></div>
                <p>Loading security audit logs...</p>
              </div>
            ) : (
              <div className="pv-admin-table-responsive">
                <table className="pv-admin-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Module</th>
                      <th>Action</th>
                      <th>Actor</th>
                      <th>IP</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <span className="pv-admin-text-sm pv-admin-text-muted">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </td>
                        <td>
                          <span className="pv-admin-tag">{log.module}</span>
                        </td>
                        <td>
                          <strong>{log.action}</strong>
                        </td>
                        <td>{log.username}</td>
                        <td><code>{log.ip_address}</code></td>
                        <td style={{ maxWidth: '350px' }}>
                          <span className="pv-admin-text-sm">{log.details}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Login History & Rate Limiting */}
      {activeTab === 'logins' && (
        <div className="pv-admin-card pv-admin-table-card">
          <div className="pv-admin-card-header">
            <div>
              <h3 className="pv-admin-card-title">Authentication Attempts History</h3>
              <p className="pv-admin-card-subtitle">
                Brute-force protection: Accounts &amp; IPs are locked out after 5 consecutive failures for 15 minutes.
              </p>
            </div>
          </div>

          <div className="pv-admin-table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Username Attempted</th>
                  <th>IP Address</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {loginAttempts.map((att) => (
                  <tr key={att.id}>
                    <td>{new Date(att.attempted_at).toLocaleString()}</td>
                    <td><strong>{att.username}</strong></td>
                    <td><code>{att.ip_address}</code></td>
                    <td>
                      {att.success ? (
                        <span className="pv-admin-badge pv-admin-badge-active">
                          ✓ Success
                        </span>
                      ) : (
                        <span className="pv-admin-badge pv-admin-badge-rejected">
                          ✕ Failed Attempt
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Change Password Form */}
      {activeTab === 'password' && (
        <div className="pv-admin-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="pv-admin-card-header">
            <div>
              <h3 className="pv-admin-card-title">Update Administrator Password</h3>
              <p className="pv-admin-card-subtitle">Change credentials for current account ({currentUser?.username}).</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="pv-admin-form">
            <div className="pv-admin-form-group">
              <label className="pv-admin-label">Current Password</label>
              <input
                type="password"
                className="pv-admin-input"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Enter existing password"
              />
            </div>

            <div className="pv-admin-form-group">
              <label className="pv-admin-label">New Password (Min. 12 characters)</label>
              <input
                type="password"
                className="pv-admin-input"
                required
                minLength={12}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="Enter strong new password"
              />
            </div>

            <div className="pv-admin-form-group">
              <label className="pv-admin-label">Confirm New Password</label>
              <input
                type="password"
                className="pv-admin-input"
                required
                minLength={12}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="Re-enter new password"
              />
            </div>

            <button
              type="submit"
              className="pv-admin-btn pv-admin-btn-primary"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={isChangingPw}
            >
              {isChangingPw ? 'Updating Password...' : 'Update Password & Revoke Old Sessions'}
            </button>
          </form>
        </div>
      )}

      {/* Revocation Confirmation Modal */}
      {sessionToRevoke && (
        <div className="pv-admin-modal-backdrop" onClick={() => setSessionToRevoke(null)}>
          <div className="pv-admin-modal pv-admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <h3 className="pv-admin-modal-title">Revoke Active Session</h3>
              <button className="pv-admin-modal-close" onClick={() => setSessionToRevoke(null)}>✕</button>
            </div>
            <div className="pv-admin-modal-body">
              <p>Are you sure you want to forcibly terminate the active session for <strong>{sessionToRevoke.username}</strong> from IP <code>{sessionToRevoke.ip_address}</code>?</p>
              <p className="pv-admin-text-danger pv-admin-text-sm" style={{ marginTop: '0.5rem' }}>
                The user will be immediately logged out and will need to re-authenticate.
              </p>
            </div>
            <div className="pv-admin-modal-footer">
              <button className="pv-admin-btn pv-admin-btn-secondary" onClick={() => setSessionToRevoke(null)}>
                Cancel
              </button>
              <button className="pv-admin-btn pv-admin-btn-danger" onClick={handleRevokeSession}>
                Confirm Revocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
