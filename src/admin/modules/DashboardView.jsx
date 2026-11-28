import React, { useState, useEffect } from 'react';

export default function DashboardView({ token, onNavigate, showToast }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      if (result.success) {
        setData(result);
      } else {
        showToast(result.error || 'Failed to load dashboard metrics', 'error');
      }
    } catch (err) {
      showToast('Error connecting to administration server', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  if (isLoading || !data) {
    return (
      <div className="pv-admin-loading-container">
        <div className="pv-admin-spinner" />
        <p>Retrieving real-time sanctuary telemetry...</p>
      </div>
    );
  }

  const { stats, recentActivities, systemHealth } = data;

  return (
    <div className="pv-admin-view-content">
      {/* View Header */}
      <div className="pv-admin-view-header">
        <div>
          <h2 className="pv-admin-view-title">Sanctuary Overview Dashboard</h2>
          <p className="pv-admin-view-sub">Real-time database metrics, studio inquiries, and system operations.</p>
        </div>
        <button className="pv-admin-btn-secondary" onClick={fetchDashboardData}>
          &#8635; Refresh Metrics
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="pv-admin-kpi-grid">
        {/* Users Card */}
        <div className="pv-admin-kpi-card" onClick={() => onNavigate('users')}>
          <div className="kpi-icon-wrap user-icon">&#128101;</div>
          <div className="kpi-data">
            <span className="kpi-label">Registered Administrators</span>
            <span className="kpi-value">{stats.users.total}</span>
            <span className="kpi-trend positive">{stats.users.active} Active accounts</span>
          </div>
        </div>

        {/* Contact Inquiries Card */}
        <div className="pv-admin-kpi-card" onClick={() => onNavigate('messages')}>
          <div className="kpi-icon-wrap message-icon">&#128236;</div>
          <div className="kpi-data">
            <span className="kpi-label">Contact &amp; Session Inquiries</span>
            <span className="kpi-value">{stats.messages.total}</span>
            <span className={`kpi-trend ${stats.messages.unread > 0 ? 'warning' : 'positive'}`}>
              {stats.messages.unread} Unread requests
            </span>
          </div>
        </div>

        {/* Content Entries Card */}
        <div className="pv-admin-kpi-card" onClick={() => onNavigate('content')}>
          <div className="kpi-icon-wrap content-icon">&#9997;</div>
          <div className="kpi-data">
            <span className="kpi-label">Educational Articles</span>
            <span className="kpi-value">{stats.content.total}</span>
            <span className="kpi-trend positive">{stats.content.published} Published entries</span>
          </div>
        </div>

        {/* Community Testimonials Card */}
        <div className="pv-admin-kpi-card" onClick={() => onNavigate('testimonials')}>
          <div className="kpi-icon-wrap review-icon">&#9733;</div>
          <div className="kpi-data">
            <span className="kpi-label">Community Reflections</span>
            <span className="kpi-value">{stats.testimonials.total}</span>
            <span className={`kpi-trend ${stats.testimonials.pending > 0 ? 'warning' : 'positive'}`}>
              {stats.testimonials.pending} Pending review
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: System Health & Recent Audits */}
      <div className="pv-admin-dashboard-split">
        {/* System & Database Health */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128187; System &amp; Database Health</h3>
            <span className="status-live-pill">Live Operational</span>
          </div>
          <div className="system-health-list">
            <div className="health-row">
              <span className="health-label">Database Engine:</span>
              <span className="health-val highlight">{systemHealth.database}</span>
            </div>
            <div className="health-row">
              <span className="health-label">API Gateway:</span>
              <span className="health-val highlight">{systemHealth.serverStatus}</span>
            </div>
            <div className="health-row">
              <span className="health-label">Node Runtime:</span>
              <span className="health-val">{systemHealth.nodeVersion}</span>
            </div>
            <div className="health-row">
              <span className="health-label">Server Uptime:</span>
              <span className="health-val">{Math.floor(systemHealth.uptimeSeconds / 60)} minutes</span>
            </div>
            <div className="health-row">
              <span className="health-label">Memory Usage:</span>
              <span className="health-val">{systemHealth.memoryUsageMb} MB (RSS)</span>
            </div>
          </div>

          <div className="quick-actions-bar">
            <h4>Quick Studio Navigation</h4>
            <div className="action-pills-row">
              <button className="quick-pill" onClick={() => onNavigate('messages')}>Review Inquiries</button>
              <button className="quick-pill" onClick={() => onNavigate('content')}>New Article</button>
              <button className="quick-pill" onClick={() => onNavigate('website')}>Studio Hours</button>
              <button className="quick-pill" onClick={() => onNavigate('analytics')}>Export CSV</button>
            </div>
          </div>
        </div>

        {/* Recent Activity Audit Feed */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128392; Recent Administrative Activity</h3>
            <button className="card-link-btn" onClick={() => onNavigate('security')}>View All Logs &rarr;</button>
          </div>
          <div className="activity-feed-list">
            {recentActivities.map((act) => (
              <div key={act.id} className="activity-feed-item">
                <div className="activity-dot" />
                <div className="activity-details">
                  <div className="activity-top-row">
                    <span className="activity-action">{act.action}</span>
                    <span className="activity-module">[{act.module}]</span>
                    <span className="activity-time">{new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="activity-desc">{act.details}</p>
                  <span className="activity-actor">By: {act.username || 'System'} ({act.ip_address})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
