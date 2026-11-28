import React, { useState, useEffect } from 'react';

export default function AnalyticsView({ token, showToast }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      if (result.success) {
        setData(result.analytics);
      } else {
        showToast(result.error || 'Failed to load analytics', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [token]);

  const handleExportCsv = async () => {
    try {
      // Fetch fresh messages to export
      const res = await fetch('/api/admin/messages', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      if (!result.success || !result.messages) {
        showToast('No inquiry data available for export', 'error');
        return;
      }

      const rows = [
        ['ID', 'Name', 'Email', 'Phone', 'Service', 'Session Type', 'Status', 'Date', 'Message']
      ];

      result.messages.forEach((m) => {
        rows.push([
          m.id,
          `"${(m.name || '').replace(/"/g, '""')}"`,
          `"${(m.email || '').replace(/"/g, '""')}"`,
          `"${(m.phone || '').replace(/"/g, '""')}"`,
          `"${(m.service || '').replace(/"/g, '""')}"`,
          `"${(m.session_type || '').replace(/"/g, '""')}"`,
          m.status,
          m.created_at,
          `"${(m.message || '').replace(/"/g, '""')}"`
        ]);
      });

      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `pause_and_vibe_inquiries_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast('Inquiry report exported to CSV successfully!', 'success');
    } catch (err) {
      showToast('Export failed', 'error');
    }
  };

  if (isLoading || !data) {
    return (
      <div className="pv-admin-loading-container">
        <div className="pv-admin-spinner" />
        <p>Compiling telemetry and analytics...</p>
      </div>
    );
  }

  const { messagesByService, messagesByStatus, auditByModule } = data;
  const totalInquiries = messagesByService.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="pv-admin-view-content">
      {/* Header */}
      <div className="pv-admin-view-header">
        <div>
          <h2 className="pv-admin-view-title">Sanctuary Analytics &amp; Telemetry</h2>
          <p className="pv-admin-view-sub">Track seeker inquiries, discipline interest distributions, and system operations.</p>
        </div>
        <div className="analytics-header-actions">
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="pv-admin-select-sm">
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last Quarter</option>
            <option value="all">All Time</option>
          </select>
          <button className="pv-admin-btn-primary" onClick={handleExportCsv}>
            &#128196; Export Inquiries (CSV)
          </button>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="pv-admin-dashboard-split">
        {/* Service Popularity Breakdown */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128202; Inquiries by Healing Discipline</h3>
            <span className="count-pill">{totalInquiries} Total</span>
          </div>

          <div className="analytics-bar-list">
            {messagesByService.length === 0 ? (
              <p className="empty-sub">No inquiries recorded yet.</p>
            ) : (
              messagesByService.map((item, idx) => {
                const percent = totalInquiries > 0 ? Math.round((item.count / totalInquiries) * 100) : 0;
                return (
                  <div key={idx} className="analytics-bar-item">
                    <div className="bar-labels-row">
                      <span className="bar-title">{item.service}</span>
                      <span className="bar-val">{item.count} ({percent}%)</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Inquiries Resolution Pipeline */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128257; Inquiry Lifecycle Resolution</h3>
          </div>

          <div className="pipeline-cards-row">
            {messagesByStatus.map((item, idx) => (
              <div key={idx} className={`pipeline-mini-card status-${item.status}`}>
                <span className="pipeline-status-name">{item.status.toUpperCase()}</span>
                <span className="pipeline-count">{item.count}</span>
                <span className="pipeline-sub">Inquiries in stage</span>
              </div>
            ))}
          </div>

          {/* Administrative Module Usage */}
          <div className="module-usage-section" style={{ marginTop: '2rem' }}>
            <h4 style={{ color: '#e7d5ae', fontSize: '0.86rem', marginBottom: '0.8rem' }}>
              Operational Activity by Module:
            </h4>
            <div className="module-chips-wrap">
              {auditByModule.map((m, idx) => (
                <div key={idx} className="module-audit-chip">
                  <span className="chip-name">{m.module}</span>
                  <span className="chip-count">{m.count} events</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
