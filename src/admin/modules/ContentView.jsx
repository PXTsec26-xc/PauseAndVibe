import React, { useState, useEffect } from 'react';

export default function ContentView({ token, showToast }) {
  const [content, setContent] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'yoga',
    excerpt: '',
    content: '',
    status: 'draft',
    tags: ''
  });

  const fetchContent = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (categoryFilter) params.append('category', categoryFilter);
      if (statusFilter) params.append('status', statusFilter);

      const res = await fetch(`/api/admin/content?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.content);
      } else {
        showToast(data.error || 'Failed to fetch content', 'error');
      }
    } catch (err) {
      showToast('Network error while retrieving content', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [searchQuery, categoryFilter, statusFilter, token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      showToast('Title and content body are required', 'error');
      return;
    }

    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Article created successfully!', 'success');
        setIsCreateModalOpen(false);
        setFormData({ title: '', slug: '', category: 'yoga', excerpt: '', content: '', status: 'draft', tags: '' });
        fetchContent();
      } else {
        showToast(data.error || 'Failed to create article', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const res = await fetch(`/api/admin/content/${editingItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Article updated.', 'success');
        setEditingItem(null);
        fetchContent();
      } else {
        showToast(data.error || 'Failed to update article', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch(`/api/admin/content/${item.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Article status changed to ${nextStatus}.`, 'success');
        fetchContent();
      }
    } catch (err) {
      showToast('Failed to toggle article status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmItem) return;

    try {
      const res = await fetch(`/api/admin/content/${deleteConfirmItem.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast('Article deleted.', 'success');
        setDeleteConfirmItem(null);
        fetchContent();
      } else {
        showToast(data.error || 'Failed to delete article', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      slug: item.slug,
      category: item.category,
      excerpt: item.excerpt || '',
      content: item.content,
      status: item.status,
      tags: item.tags || ''
    });
  };

  return (
    <div className="pv-admin-view-content">
      {/* Header */}
      <div className="pv-admin-view-header">
        <div>
          <h2 className="pv-admin-view-title">Sanctuary Knowledge &amp; Content</h2>
          <p className="pv-admin-view-sub">Publish educational reflections, curate awareness guides, and manage sanctuary articles.</p>
        </div>
        <button className="pv-admin-btn-primary" onClick={() => {
          setFormData({ title: '', slug: '', category: 'yoga', excerpt: '', content: '', status: 'draft', tags: '' });
          setIsCreateModalOpen(true);
        }}>
          + Create New Article
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="pv-admin-filter-bar">
        <div className="filter-search-box">
          <span className="search-icon">&#128269;</span>
          <input
            type="text"
            placeholder="Search articles by title, tag, or content keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-select-group">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            <option value="yoga">Yoga &amp; Movement</option>
            <option value="chakra">Chakras &amp; Subtle Energy</option>
            <option value="sound">Sound Therapy</option>
            <option value="meditation">Meditation</option>
            <option value="nutrition">Ayurvedic Nutrition</option>
            <option value="lifestyle">Conscious Living</option>
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Content Table */}
      <div className="pv-admin-table-card">
        {isLoading ? (
          <div className="pv-admin-loading-container">
            <div className="pv-admin-spinner" />
            <p>Loading sanctuary articles...</p>
          </div>
        ) : content.length === 0 ? (
          <div className="pv-admin-empty-state">
            <span className="empty-icon">&#9997;</span>
            <h4>No Articles Found</h4>
            <p>No content matches your search filter. Click "+ Create New Article" to draft one.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th>Title &amp; Slug</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Author</th>
                  <th>Tags</th>
                  <th>Last Modified</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {content.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="content-title-cell">
                        <strong>{item.title}</strong>
                        <span className="slug-tag">/{item.slug}</span>
                      </div>
                    </td>
                    <td>
                      <span className="category-pill">{item.category.toUpperCase()}</span>
                    </td>
                    <td>
                      <button 
                        className={`pv-badge status-${item.status} clickable-badge`}
                        onClick={() => handleToggleStatus(item)}
                        title="Click to toggle publish status"
                      >
                        {item.status.toUpperCase()} &#8646;
                      </button>
                    </td>
                    <td>{item.author_name || 'Sanctuary Team'}</td>
                    <td>
                      <span className="tags-preview">{item.tags || 'General'}</span>
                    </td>
                    <td>{new Date(item.updated_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-action-btns">
                        <button className="table-btn-edit" onClick={() => openEditModal(item)}>
                          Edit
                        </button>
                        <button className="table-btn-delete" onClick={() => setDeleteConfirmItem(item)}>
                          Delete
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

      {/* Create Article Modal */}
      {isCreateModalOpen && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card large-modal">
            <div className="modal-header">
              <h3>Compose New Educational Article</h3>
              <button className="modal-close-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreate} className="pv-admin-modal-form">
              <div className="form-group">
                <label>Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Harmonic Acoustic Resonance in Daily Meditation"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label>Category *</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    <option value="yoga">Yoga &amp; Movement</option>
                    <option value="chakra">Chakras &amp; Subtle Energy</option>
                    <option value="sound">Sound Therapy</option>
                    <option value="meditation">Meditation</option>
                    <option value="nutrition">Ayurvedic Nutrition</option>
                    <option value="lifestyle">Conscious Living</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Publication Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="draft">Draft (Private)</option>
                    <option value="published">Published (Public)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Excerpt / Summary</label>
                <textarea
                  rows="2"
                  placeholder="Short introductory summary for cards and search snippets..."
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Article Body Content *</label>
                <textarea
                  rows="8"
                  required
                  placeholder="Write the educational narrative here..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Search Keywords &amp; Tags (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g., sound bath, singing bowls, 432 Hz, stillness"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="pv-admin-btn-secondary" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="pv-admin-btn-primary">
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Article Modal */}
      {editingItem && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card large-modal">
            <div className="modal-header">
              <h3>Edit Article: {editingItem.title}</h3>
              <button className="modal-close-btn" onClick={() => setEditingItem(null)}>&times;</button>
            </div>
            <form onSubmit={handleUpdate} className="pv-admin-modal-form">
              <div className="form-group">
                <label>Article Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    <option value="yoga">Yoga &amp; Movement</option>
                    <option value="chakra">Chakras &amp; Subtle Energy</option>
                    <option value="sound">Sound Therapy</option>
                    <option value="meditation">Meditation</option>
                    <option value="nutrition">Ayurvedic Nutrition</option>
                    <option value="lifestyle">Conscious Living</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Excerpt / Summary</label>
                <textarea
                  rows="2"
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Body Content</label>
                <textarea
                  rows="8"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Tags</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="pv-admin-btn-secondary" onClick={() => setEditingItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="pv-admin-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmItem && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card confirm-card">
            <div className="modal-header danger-header">
              <h3>Confirm Article Deletion</h3>
              <button className="modal-close-btn" onClick={() => setDeleteConfirmItem(null)}>&times;</button>
            </div>
            <div className="confirm-body">
              <p>
                Are you sure you want to permanently delete article{' '}
                <strong>"{deleteConfirmItem.title}"</strong>?
              </p>
              <p className="warning-sub">This action will remove it permanently from the knowledge base.</p>
            </div>
            <div className="modal-actions">
              <button className="pv-admin-btn-secondary" onClick={() => setDeleteConfirmItem(null)}>
                Cancel
              </button>
              <button className="pv-admin-btn-danger" onClick={handleDelete}>
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
