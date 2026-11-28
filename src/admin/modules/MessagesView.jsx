import React, { useState, useEffect, useMemo } from 'react';

export default function MessagesView({ token, onShowToast }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/messages', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages || []);
      } else {
        onShowToast?.(data.error || 'Failed to fetch inquiries', 'error');
      }
    } catch (err) {
      onShowToast?.(`Error fetching inquiries: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [token]);

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
      const term = searchTerm.toLowerCase();
      const matchesSearch = !term || 
        msg.name.toLowerCase().includes(term) ||
        msg.email.toLowerCase().includes(term) ||
        msg.phone.toLowerCase().includes(term) ||
        msg.service.toLowerCase().includes(term) ||
        msg.message.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [messages, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    return {
      total: messages.length,
      unread: messages.filter(m => m.status === 'unread').length,
      in_progress: messages.filter(m => m.status === 'in_progress').length,
      resolved: messages.filter(m => m.status === 'resolved').length
    };
  }, [messages]);

  const handleOpenDetail = (msg) => {
    setSelectedMessage(msg);
    setNotesDraft(msg.notes || '');
  };

  const handleUpdateStatus = async (msgId, newStatus) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/messages/${msgId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.(`Inquiry status updated to ${newStatus}`, 'success');
        setMessages(prev => prev.map(m => m.id === msgId ? { ...m, status: newStatus } : m));
        if (selectedMessage && selectedMessage.id === msgId) {
          setSelectedMessage(prev => ({ ...prev, status: newStatus }));
        }
      } else {
        onShowToast?.(data.error || 'Failed to update status', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedMessage) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/messages/${selectedMessage.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes: notesDraft })
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Concierge internal notes saved', 'success');
        setMessages(prev => prev.map(m => m.id === selectedMessage.id ? { ...m, notes: notesDraft } : m));
        setSelectedMessage(prev => ({ ...prev, notes: notesDraft }));
      } else {
        onShowToast?.(data.error || 'Failed to save notes', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!messageToDelete) return;
    try {
      const res = await fetch(`/api/admin/messages/${messageToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Inquiry deleted from records', 'success');
        setMessages(prev => prev.filter(m => m.id !== messageToDelete.id));
        if (selectedMessage && selectedMessage.id === messageToDelete.id) {
          setSelectedMessage(null);
        }
        setMessageToDelete(null);
      } else {
        onShowToast?.(data.error || 'Failed to delete inquiry', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Service', 'Session Type', 'Status', 'Date', 'Message', 'Notes'];
    const rows = filteredMessages.map(m => [
      m.id,
      `"${m.name.replace(/"/g, '""')}"`,
      `"${m.email}"`,
      `"${m.phone}"`,
      `"${m.service}"`,
      `"${m.session_type}"`,
      `"${m.status}"`,
      `"${m.created_at}"`,
      `"${(m.message || '').replace(/"/g, '""')}"`,
      `"${(m.notes || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pause_and_vibe_inquiries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast?.('Exported inquiries CSV successfully', 'success');
  };

  return (
    <div className="pv-admin-module">
      <header className="pv-admin-module-header">
        <div>
          <h2 className="pv-admin-module-title">Sanctuary Inquiries &amp; Messages</h2>
          <p className="pv-admin-module-desc">Review and respond to client session inquiries from the public website.</p>
        </div>
        <div className="pv-admin-header-actions">
          <button className="pv-admin-btn pv-admin-btn-secondary" onClick={handleExportCSV}>
            📥 Export CSV
          </button>
          <button className="pv-admin-btn pv-admin-btn-primary" onClick={fetchMessages}>
            🔄 Refresh
          </button>
        </div>
      </header>

      {/* Metric Pills */}
      <div className="pv-admin-stats-row">
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('all')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Total Inquiries</span>
          <span className="pv-admin-stat-value">{counts.total}</span>
        </div>
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('unread')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Unread</span>
          <span className="pv-admin-stat-value" style={{ color: '#f39c12' }}>{counts.unread}</span>
        </div>
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('in_progress')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">In Progress</span>
          <span className="pv-admin-stat-value" style={{ color: '#3498db' }}>{counts.in_progress}</span>
        </div>
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('resolved')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Resolved</span>
          <span className="pv-admin-stat-value" style={{ color: '#2ecc71' }}>{counts.resolved}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pv-admin-controls-bar">
        <div className="pv-admin-search-wrap">
          <span className="pv-admin-search-icon">🔍</span>
          <input
            type="text"
            className="pv-admin-input pv-admin-search-input"
            placeholder="Search by seeker name, email, phone, or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="pv-admin-clear-btn" onClick={() => setSearchTerm('')}>✕</button>
          )}
        </div>

        <div className="pv-admin-filter-group">
          <label className="pv-admin-filter-label">Status:</label>
          <select 
            className="pv-admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses ({counts.total})</option>
            <option value="unread">Unread ({counts.unread})</option>
            <option value="in_progress">In Progress ({counts.in_progress})</option>
            <option value="resolved">Resolved ({counts.resolved})</option>
          </select>
        </div>
      </div>

      {/* Messages Table */}
      <div className="pv-admin-card pv-admin-table-card">
        {isLoading ? (
          <div className="pv-admin-loading-state">
            <div className="pv-admin-spinner"></div>
            <p>Loading sanctuary inquiries...</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="pv-admin-empty-state">
            <span className="pv-admin-empty-icon">✉️</span>
            <h3>No inquiries match your criteria</h3>
            <p>Try clearing your search term or changing the status filter.</p>
          </div>
        ) : (
          <div className="pv-admin-table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Seeker</th>
                  <th>Service Requested</th>
                  <th>Session Type</th>
                  <th>Submitted</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((msg) => (
                  <tr key={msg.id} className={msg.status === 'unread' ? 'pv-admin-row-highlight' : ''}>
                    <td>
                      <span className={`pv-admin-badge pv-admin-badge-${msg.status}`}>
                        {msg.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div className="pv-admin-user-cell">
                        <strong>{msg.name}</strong>
                        <span className="pv-admin-subtext">{msg.email} &bull; {msg.phone}</span>
                      </div>
                    </td>
                    <td>
                      <span className="pv-admin-tag">{msg.service}</span>
                    </td>
                    <td>
                      <span className="pv-admin-text-sm">{msg.session_type}</span>
                    </td>
                    <td>
                      <span className="pv-admin-text-sm pv-admin-text-muted">
                        {new Date(msg.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="pv-admin-action-btn-group">
                        <button 
                          className="pv-admin-btn-icon" 
                          title="View & Edit Details"
                          onClick={() => handleOpenDetail(msg)}
                        >
                          👁️ View
                        </button>
                        <button 
                          className="pv-admin-btn-icon pv-admin-btn-icon-danger" 
                          title="Delete Inquiry"
                          onClick={() => setMessageToDelete(msg)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail & Concierge Notes Modal */}
      {selectedMessage && (
        <div className="pv-admin-modal-backdrop" onClick={() => setSelectedMessage(null)}>
          <div className="pv-admin-modal pv-admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <div>
                <span className={`pv-admin-badge pv-admin-badge-${selectedMessage.status}`}>
                  {selectedMessage.status.replace('_', ' ')}
                </span>
                <h3 className="pv-admin-modal-title" style={{ marginTop: '0.4rem' }}>
                  Inquiry from {selectedMessage.name}
                </h3>
              </div>
              <button className="pv-admin-modal-close" onClick={() => setSelectedMessage(null)}>✕</button>
            </div>

            <div className="pv-admin-modal-body">
              <div className="pv-admin-detail-grid">
                <div className="pv-admin-detail-field">
                  <label>Seeker Name</label>
                  <div>{selectedMessage.name}</div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Email Address</label>
                  <div>
                    <a href={`mailto:${selectedMessage.email}`} className="pv-admin-link">
                      {selectedMessage.email} ✉️
                    </a>
                  </div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Phone / WhatsApp</label>
                  <div>
                    <a href={`tel:${selectedMessage.phone}`} className="pv-admin-link">
                      {selectedMessage.phone} 📞
                    </a>
                  </div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Service Inquired</label>
                  <div className="pv-admin-tag">{selectedMessage.service}</div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Session Format</label>
                  <div>{selectedMessage.session_type}</div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Submitted At</label>
                  <div>{new Date(selectedMessage.created_at).toLocaleString()}</div>
                </div>
              </div>

              <div className="pv-admin-detail-message-box">
                <label className="pv-admin-label">Seeker's Message / Intention</label>
                <div className="pv-admin-message-content">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="pv-admin-form-group" style={{ marginTop: '1.2rem' }}>
                <label className="pv-admin-label">Workflow Status</label>
                <div className="pv-admin-status-picker">
                  {['unread', 'read', 'in_progress', 'resolved'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`pv-admin-status-pill ${selectedMessage.status === st ? 'active' : ''}`}
                      onClick={() => handleUpdateStatus(selectedMessage.id, st)}
                      disabled={isUpdating}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pv-admin-form-group">
                <label className="pv-admin-label">Internal Studio Notes (Private)</label>
                <textarea
                  className="pv-admin-textarea"
                  rows={4}
                  placeholder="Record scheduling preferences, phone call notes, medical notes, or follow-up details..."
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                />
              </div>
            </div>

            <div className="pv-admin-modal-footer">
              <button 
                className="pv-admin-btn pv-admin-btn-secondary" 
                onClick={() => setSelectedMessage(null)}
              >
                Close
              </button>
              <button 
                className="pv-admin-btn pv-admin-btn-primary" 
                onClick={handleSaveNotes}
                disabled={isUpdating}
              >
                {isUpdating ? 'Saving...' : 'Save Internal Notes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {messageToDelete && (
        <div className="pv-admin-modal-backdrop" onClick={() => setMessageToDelete(null)}>
          <div className="pv-admin-modal pv-admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <h3 className="pv-admin-modal-title">Delete Inquiry Record</h3>
              <button className="pv-admin-modal-close" onClick={() => setMessageToDelete(null)}>✕</button>
            </div>
            <div className="pv-admin-modal-body">
              <p>Are you sure you want to permanently delete the inquiry from <strong>{messageToDelete.name}</strong>?</p>
              <p className="pv-admin-text-danger pv-admin-text-sm" style={{ marginTop: '0.5rem' }}>
                This action cannot be undone and will remove all internal notes associated with this seeker.
              </p>
            </div>
            <div className="pv-admin-modal-footer">
              <button className="pv-admin-btn pv-admin-btn-secondary" onClick={() => setMessageToDelete(null)}>
                Cancel
              </button>
              <button className="pv-admin-btn pv-admin-btn-danger" onClick={handleDelete}>
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
