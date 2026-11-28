import React, { useState, useEffect, useMemo } from 'react';

export default function TestimonialsView({ token, onShowToast }) {
  const [testimonials, setTestimonials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchTestimonials = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/testimonials', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTestimonials(data.testimonials || []);
      } else {
        onShowToast?.(data.error || 'Failed to fetch testimonials', 'error');
      }
    } catch (err) {
      onShowToast?.(`Error fetching testimonials: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, [token]);

  const filteredTestimonials = useMemo(() => {
    return testimonials.filter(t => {
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const term = searchTerm.toLowerCase();
      const matchesSearch = !term ||
        t.name.toLowerCase().includes(term) ||
        (t.role && t.role.toLowerCase().includes(term)) ||
        t.service.toLowerCase().includes(term) ||
        t.review.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [testimonials, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    return {
      total: testimonials.length,
      published: testimonials.filter(t => t.is_published === 1).length,
      pending: testimonials.filter(t => t.status === 'pending').length,
      approved: testimonials.filter(t => t.status === 'approved').length,
      rejected: testimonials.filter(t => t.status === 'rejected').length
    };
  }, [testimonials]);

  const handleUpdate = async (id, updates) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Testimonial status updated', 'success');
        setTestimonials(prev => prev.map(t => t.id === id ? { 
          ...t, 
          status: updates.status !== undefined ? updates.status : t.status,
          is_published: updates.isPublished !== undefined ? (updates.isPublished ? 1 : 0) : t.is_published
        } : t));
        if (selectedItem && selectedItem.id === id) {
          setSelectedItem(prev => ({
            ...prev,
            status: updates.status !== undefined ? updates.status : prev.status,
            is_published: updates.isPublished !== undefined ? (updates.isPublished ? 1 : 0) : prev.is_published
          }));
        }
      } else {
        onShowToast?.(data.error || 'Failed to update testimonial', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      const res = await fetch(`/api/admin/testimonials/${itemToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.('Testimonial removed from records', 'success');
        setTestimonials(prev => prev.filter(t => t.id !== itemToDelete.id));
        if (selectedItem && selectedItem.id === itemToDelete.id) {
          setSelectedItem(null);
        }
        setItemToDelete(null);
      } else {
        onShowToast?.(data.error || 'Failed to delete testimonial', 'error');
      }
    } catch (err) {
      onShowToast?.(`Network error: ${err.message}`, 'error');
    }
  };

  return (
    <div className="pv-admin-module">
      <header className="pv-admin-module-header">
        <div>
          <h2 className="pv-admin-module-title">Community Stories &amp; Testimonials</h2>
          <p className="pv-admin-module-desc">Moderate, approve, and curate community reflections displayed on the website.</p>
        </div>
        <div className="pv-admin-header-actions">
          <button className="pv-admin-btn pv-admin-btn-primary" onClick={fetchTestimonials}>
            🔄 Refresh
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="pv-admin-stats-row">
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('all')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Total Reflections</span>
          <span className="pv-admin-stat-value">{counts.total}</span>
        </div>
        <div className="pv-admin-stat-card" style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Publicly Live</span>
          <span className="pv-admin-stat-value" style={{ color: '#2ecc71' }}>{counts.published}</span>
        </div>
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('pending')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Awaiting Moderation</span>
          <span className="pv-admin-stat-value" style={{ color: '#f39c12' }}>{counts.pending}</span>
        </div>
        <div className="pv-admin-stat-card" onClick={() => setStatusFilter('approved')} style={{ cursor: 'pointer' }}>
          <span className="pv-admin-stat-label">Approved</span>
          <span className="pv-admin-stat-value" style={{ color: '#00d2d3' }}>{counts.approved}</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="pv-admin-controls-bar">
        <div className="pv-admin-search-wrap">
          <span className="pv-admin-search-icon">🔍</span>
          <input
            type="text"
            className="pv-admin-input pv-admin-search-input"
            placeholder="Search by community seeker, service, or story excerpt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="pv-admin-clear-btn" onClick={() => setSearchTerm('')}>✕</button>
          )}
        </div>

        <div className="pv-admin-filter-group">
          <label className="pv-admin-filter-label">Filter:</label>
          <select 
            className="pv-admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Reviews ({counts.total})</option>
            <option value="approved">Approved ({counts.approved})</option>
            <option value="pending">Pending Moderation ({counts.pending})</option>
            <option value="rejected">Rejected ({counts.rejected})</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="pv-admin-card pv-admin-table-card">
        {isLoading ? (
          <div className="pv-admin-loading-state">
            <div className="pv-admin-spinner"></div>
            <p>Loading community testimonials...</p>
          </div>
        ) : filteredTestimonials.length === 0 ? (
          <div className="pv-admin-empty-state">
            <span className="pv-admin-empty-icon">💬</span>
            <h3>No testimonials match your criteria</h3>
            <p>Try clearing your search query or switching filters.</p>
          </div>
        ) : (
          <div className="pv-admin-table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th>Seeker</th>
                  <th>Service</th>
                  <th>Reflection Preview</th>
                  <th>Status</th>
                  <th>Live on Web</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTestimonials.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="pv-admin-user-cell">
                        <strong>{t.name}</strong>
                        <span className="pv-admin-subtext">{t.role || 'Community Seeker'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="pv-admin-tag">{t.service}</span>
                    </td>
                    <td style={{ maxWidth: '340px' }}>
                      <p className="pv-admin-table-excerpt">
                        "{t.review}"
                      </p>
                    </td>
                    <td>
                      <span className={`pv-admin-badge pv-admin-badge-${t.status}`}>
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`pv-admin-toggle-switch ${t.is_published ? 'active' : ''}`}
                        title={t.is_published ? 'Published (Click to hide)' : 'Hidden (Click to publish)'}
                        disabled={isUpdating}
                        onClick={() => handleUpdate(t.id, { isPublished: !t.is_published })}
                      >
                        <span className="pv-admin-toggle-slider" />
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="pv-admin-action-btn-group">
                        <button 
                          className="pv-admin-btn-icon" 
                          title="View Full Reflection"
                          onClick={() => setSelectedItem(t)}
                        >
                          👁️ View
                        </button>
                        {t.status === 'pending' && (
                          <button 
                            className="pv-admin-btn-icon pv-admin-btn-icon-success" 
                            title="Approve Story"
                            onClick={() => handleUpdate(t.id, { status: 'approved', isPublished: true })}
                          >
                            ✓ Approve
                          </button>
                        )}
                        <button 
                          className="pv-admin-btn-icon pv-admin-btn-icon-danger" 
                          title="Delete Reflection"
                          onClick={() => setItemToDelete(t)}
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

      {/* Detail Modal */}
      {selectedItem && (
        <div className="pv-admin-modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="pv-admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <div>
                <span className={`pv-admin-badge pv-admin-badge-${selectedItem.status}`}>
                  {selectedItem.status}
                </span>
                <h3 className="pv-admin-modal-title" style={{ marginTop: '0.4rem' }}>
                  Reflection from {selectedItem.name}
                </h3>
              </div>
              <button className="pv-admin-modal-close" onClick={() => setSelectedItem(null)}>✕</button>
            </div>

            <div className="pv-admin-modal-body">
              <div className="pv-admin-detail-grid">
                <div className="pv-admin-detail-field">
                  <label>Seeker</label>
                  <div><strong>{selectedItem.name}</strong></div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Community Role</label>
                  <div>{selectedItem.role || 'Studio Seeker'}</div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Service Experienced</label>
                  <div className="pv-admin-tag">{selectedItem.service}</div>
                </div>
                <div className="pv-admin-detail-field">
                  <label>Submitted Date</label>
                  <div>{new Date(selectedItem.created_at).toLocaleDateString()}</div>
                </div>
              </div>

              <div className="pv-admin-detail-message-box" style={{ marginTop: '1.2rem' }}>
                <label className="pv-admin-label">Community Reflection</label>
                <div className="pv-admin-message-content" style={{ fontStyle: 'italic' }}>
                  "{selectedItem.review}"
                </div>
              </div>

              <div className="pv-admin-form-group" style={{ marginTop: '1.2rem' }}>
                <label className="pv-admin-label">Moderation Decision</label>
                <div className="pv-admin-status-picker">
                  {['approved', 'pending', 'rejected'].map(st => (
                    <button
                      key={st}
                      type="button"
                      className={`pv-admin-status-pill ${selectedItem.status === st ? 'active' : ''}`}
                      onClick={() => handleUpdate(selectedItem.id, { status: st })}
                      disabled={isUpdating}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pv-admin-form-group">
                <label className="pv-admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={!!selectedItem.is_published}
                    onChange={(e) => handleUpdate(selectedItem.id, { isPublished: e.target.checked })}
                    disabled={isUpdating}
                  />
                  <span>Display live on the public website (/testimonials)</span>
                </label>
              </div>
            </div>

            <div className="pv-admin-modal-footer">
              <button className="pv-admin-btn pv-admin-btn-secondary" onClick={() => setSelectedItem(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {itemToDelete && (
        <div className="pv-admin-modal-backdrop" onClick={() => setItemToDelete(null)}>
          <div className="pv-admin-modal pv-admin-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <h3 className="pv-admin-modal-title">Delete Testimonial</h3>
              <button className="pv-admin-modal-close" onClick={() => setItemToDelete(null)}>✕</button>
            </div>
            <div className="pv-admin-modal-body">
              <p>Are you sure you want to permanently delete the reflection from <strong>{itemToDelete.name}</strong>?</p>
              <p className="pv-admin-text-danger pv-admin-text-sm" style={{ marginTop: '0.5rem' }}>
                This record will be permanently purged from the database and audit trail.
              </p>
            </div>
            <div className="pv-admin-modal-footer">
              <button className="pv-admin-btn pv-admin-btn-secondary" onClick={() => setItemToDelete(null)}>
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
