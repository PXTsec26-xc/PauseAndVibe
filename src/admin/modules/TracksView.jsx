import React, { useState, useEffect, useCallback } from 'react';

export default function TracksView({ token, onShowToast }) {
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState(null);
  const [deleteConfirmTrack, setDeleteConfirmTrack] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    duration: '',
    frequency: '',
    category: 'Solfeggio Frequencies',
    description: '',
    artwork_url: '',
    audio_url: '',
    official_link: '',
    embed_url: '',
    is_featured: false,
    is_published: true,
    order_index: 0
  });

  const CATEGORIES = [
    'Solfeggio Frequencies',
    'Meditation',
    'Theta Waves',
    'OM Chanting',
    'Deep Relaxation',
    'Chakra Soundscapes',
    'Sleep & Calm'
  ];

  const fetchTracks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/tracks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.tracks)) {
        setTracks(data.tracks);
      } else {
        onShowToast?.(data.error || 'Failed to fetch tracks', 'error');
      }
    } catch (err) {
      onShowToast?.('Network error while retrieving audio tracks', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [token, onShowToast]);

  useEffect(() => {
    fetchTracks();
  }, [fetchTracks]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingTrack(null);
    setFormData({
      title: '',
      artist: '',
      duration: '5:00',
      frequency: '432',
      category: 'Solfeggio Frequencies',
      description: '',
      artwork_url: '/assets/artwork/track-432-om.svg',
      audio_url: '',
      official_link: '',
      embed_url: '',
      is_featured: false,
      is_published: true,
      order_index: tracks.length + 1
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (track) => {
    setEditingTrack(track);
    setFormData({
      title: track.title,
      artist: track.artist,
      duration: track.duration,
      frequency: track.frequency ? String(track.frequency) : '',
      category: track.category,
      description: track.description || '',
      artwork_url: track.artwork_url || '',
      audio_url: track.audio_url || '',
      official_link: track.official_link || '',
      embed_url: track.embed_url || '',
      is_featured: !!track.is_featured,
      is_published: !!track.is_published,
      order_index: track.order_index || 0
    });
    setIsModalOpen(true);
  };

  // File upload handler (converts file to base64 and uploads)
  const handleFileUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result.split(',')[1];
        const res = await fetch('/api/admin/tracks/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            filename: file.name,
            type,
            data: base64Data
          })
        });
        const data = await res.json();
        if (data.success && data.url) {
          if (type === 'audio') {
            setFormData(prev => ({ ...prev, audio_url: data.url }));
            onShowToast?.(`Audio file uploaded: ${data.filename}`, 'success');
          } else {
            setFormData(prev => ({ ...prev, artwork_url: data.url }));
            onShowToast?.(`Artwork uploaded: ${data.filename}`, 'success');
          }
        } else {
          onShowToast?.(data.error || 'Upload failed', 'error');
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      onShowToast?.('File upload failed: ' + err.message, 'error');
      setIsUploading(false);
    }
  };

  // Save Track (Create or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.artist || !formData.duration) {
      onShowToast?.('Title, artist, and duration are required.', 'error');
      return;
    }

    try {
      if (editingTrack) {
        // Update
        const res = await fetch(`/api/admin/tracks/${editingTrack.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: formData.title,
            artist: formData.artist,
            duration: formData.duration,
            frequency: formData.frequency ? parseInt(formData.frequency, 10) : null,
            category: formData.category,
            description: formData.description,
            artworkUrl: formData.artwork_url,
            audioUrl: formData.audio_url,
            officialLink: formData.official_link,
            embedUrl: formData.embed_url,
            isFeatured: formData.is_featured,
            isPublished: formData.is_published,
            orderIndex: formData.order_index
          })
        });
        const data = await res.json();
        if (data.success) {
          onShowToast?.(`Track "${formData.title}" updated successfully!`, 'success');
          setIsModalOpen(false);
          fetchTracks();
        } else {
          onShowToast?.(data.error || 'Failed to update track', 'error');
        }
      } else {
        // Create
        const res = await fetch('/api/admin/tracks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            title: formData.title,
            artist: formData.artist,
            duration: formData.duration,
            frequency: formData.frequency ? parseInt(formData.frequency, 10) : null,
            category: formData.category,
            description: formData.description,
            artworkUrl: formData.artwork_url,
            audioUrl: formData.audio_url,
            officialLink: formData.official_link,
            embedUrl: formData.embed_url,
            isFeatured: formData.is_featured,
            isPublished: formData.is_published,
            orderIndex: formData.order_index
          })
        });
        const data = await res.json();
        if (data.success) {
          onShowToast?.(`Track "${formData.title}" added to library!`, 'success');
          setIsModalOpen(false);
          fetchTracks();
        } else {
          onShowToast?.(data.error || 'Failed to create track', 'error');
        }
      }
    } catch (err) {
      onShowToast?.('Failed to save track: ' + err.message, 'error');
    }
  };

  // Toggle Published Quick Action
  const handleTogglePublish = async (track) => {
    try {
      const newStatus = track.is_published ? 0 : 1;
      const res = await fetch(`/api/admin/tracks/${track.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isPublished: !!newStatus })
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.(`Track ${newStatus ? 'published' : 'unpublished'}!`, 'info');
        fetchTracks();
      }
    } catch (err) {
      onShowToast?.('Failed to toggle status', 'error');
    }
  };

  // Toggle Featured Quick Action
  const handleToggleFeatured = async (track) => {
    try {
      const newFeat = track.is_featured ? 0 : 1;
      const res = await fetch(`/api/admin/tracks/${track.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isFeatured: !!newFeat })
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.(`Track ${newFeat ? 'marked featured' : 'removed from featured'}!`, 'info');
        fetchTracks();
      }
    } catch (err) {
      onShowToast?.('Failed to toggle featured', 'error');
    }
  };

  // Delete Track
  const handleDeleteTrack = async () => {
    if (!deleteConfirmTrack) return;
    try {
      const res = await fetch(`/api/admin/tracks/${deleteConfirmTrack.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        onShowToast?.(`Track "${deleteConfirmTrack.title}" deleted.`, 'success');
        setDeleteConfirmTrack(null);
        fetchTracks();
      } else {
        onShowToast?.(data.error || 'Failed to delete track', 'error');
      }
    } catch (err) {
      onShowToast?.('Error deleting track: ' + err.message, 'error');
    }
  };

  // Filtered tracks list
  const filtered = tracks.filter(t => {
    if (categoryFilter && t.category !== categoryFilter) return false;
    if (statusFilter === 'published' && !t.is_published) return false;
    if (statusFilter === 'draft' && t.is_published) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchArtist = t.artist.toLowerCase().includes(q);
      if (!matchTitle && !matchArtist) return false;
    }
    return true;
  });

  return (
    <div className="pv-admin-view pv-admin-tracks-view">
      {/* View Header */}
      <div className="pv-admin-view-header">
        <div>
          <h1 className="pv-admin-view-title">Sound Healing Library Catalogue</h1>
          <p className="pv-admin-view-sub">
            Manage audio recordings, solfeggio frequencies, official streaming sources, and album artwork.
          </p>
        </div>
        <button className="pv-admin-btn pv-admin-btn-primary" onClick={handleOpenCreate}>
          + Add Audio Track
        </button>
      </div>

      {/* Control Filter Bar */}
      <div className="pv-admin-filter-bar">
        <div className="pv-admin-search-wrap">
          <input 
            type="text"
            placeholder="Search catalogue by title or artist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pv-admin-input pv-admin-search-input"
          />
        </div>

        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="pv-admin-select"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="pv-admin-select"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft / Unpublished</option>
        </select>
      </div>

      {/* Tracks Table */}
      <div className="pv-admin-card pv-admin-table-card">
        {isLoading ? (
          <div className="pv-admin-loading-row">
            <div className="pv-admin-spinner"></div>
            <span>Loading sanctuary tracks...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="pv-admin-empty-state">
            <p>No audio tracks match your filter criteria.</p>
          </div>
        ) : (
          <div className="pv-admin-table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>Artwork</th>
                  <th>Title &amp; Frequency</th>
                  <th>Artist</th>
                  <th>Duration</th>
                  <th>Category</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th>Official Audio Source</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((track) => (
                  <tr key={track.id}>
                    <td>
                      <img 
                        src={track.artwork_url || '/assets/artwork/track-432-om.svg'} 
                        alt={track.title} 
                        style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'cover', border: '1px solid rgba(0,210,255,0.3)' }}
                      />
                    </td>
                    <td>
                      <strong style={{ color: '#fff', fontSize: '0.92rem' }}>{track.title}</strong>
                      {track.frequency && (
                        <div style={{ fontSize: '0.74rem', color: '#00d2ff', marginTop: '2px' }}>
                          ⚡ {track.frequency} Hz Resonance
                        </div>
                      )}
                    </td>
                    <td style={{ color: '#cbd5e1' }}>{track.artist}</td>
                    <td style={{ fontFamily: 'monospace', color: '#94a3b8' }}>{track.duration}</td>
                    <td>
                      <span className="pv-admin-badge pv-admin-badge-info">
                        {track.category}
                      </span>
                    </td>
                    <td>
                      <button 
                        className={`pv-admin-btn-icon ${track.is_featured ? 'pv-admin-active-star' : ''}`}
                        onClick={() => handleToggleFeatured(track)}
                        title="Toggle Featured"
                      >
                        {track.is_featured ? '★' : '☆'}
                      </button>
                    </td>
                    <td>
                      <button 
                        className={`pv-admin-status-pill ${track.is_published ? 'status-active' : 'status-inactive'}`}
                        onClick={() => handleTogglePublish(track)}
                        title="Click to toggle published"
                      >
                        {track.is_published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td>
                      {track.audio_url ? (
                        <span style={{ color: '#00f5d4', fontSize: '0.78rem' }}>Direct Audio Stream</span>
                      ) : track.embed_url ? (
                        <span style={{ color: '#00d2ff', fontSize: '0.78rem' }}>Official Embed Linked</span>
                      ) : track.official_link ? (
                        <a 
                          href={track.official_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ color: '#8ec5fc', fontSize: '0.78rem', textDecoration: 'underline' }}
                        >
                          External Stream ↗
                        </a>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.78rem' }}>Synth Resonance</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="pv-admin-action-btn-group">
                        <button 
                          className="pv-admin-btn-sm pv-admin-btn-edit"
                          onClick={() => handleOpenEdit(track)}
                        >
                          Edit
                        </button>
                        <button 
                          className="pv-admin-btn-sm pv-admin-btn-danger"
                          onClick={() => setDeleteConfirmTrack(track)}
                        >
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

      {/* 
        Create / Edit Track Modal
      */}
      {isModalOpen && (
        <div className="pv-admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="pv-admin-modal-card pv-admin-track-modal" onClick={e => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <h2>{editingTrack ? 'Edit Audio Track' : 'Add New Audio Track'}</h2>
              <button className="pv-admin-modal-close" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="pv-admin-modal-form">
              <div className="pv-admin-form-row">
                <div className="pv-admin-form-group">
                  <label>Track Title *</label>
                  <input 
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., 528 Hz Heart Awakening"
                    className="pv-admin-input"
                  />
                </div>
                <div className="pv-admin-form-group">
                  <label>Artist Name *</label>
                  <input 
                    type="text"
                    required
                    value={formData.artist}
                    onChange={e => setFormData({ ...formData, artist: e.target.value })}
                    placeholder="e.g., Source Vibrations"
                    className="pv-admin-input"
                  />
                </div>
              </div>

              <div className="pv-admin-form-row">
                <div className="pv-admin-form-group">
                  <label>Duration * (mm:ss or hh:mm:ss)</label>
                  <input 
                    type="text"
                    required
                    value={formData.duration}
                    onChange={e => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 4:45 or 1:12:03"
                    className="pv-admin-input"
                  />
                </div>
                <div className="pv-admin-form-group">
                  <label>Frequency (Hz)</label>
                  <input 
                    type="number"
                    value={formData.frequency}
                    onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                    placeholder="e.g., 396, 432, 528, 7"
                    className="pv-admin-input"
                  />
                </div>
                <div className="pv-admin-form-group">
                  <label>Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="pv-admin-select"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="pv-admin-form-group">
                <label>Description &amp; Harmonic Notes</label>
                <textarea 
                  rows="3"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the acoustic qualities, tuning, and therapeutic intention..."
                  className="pv-admin-input"
                />
              </div>

              {/* Media & Stream Links */}
              <div className="pv-admin-form-group">
                <label>Official External Stream Link (YouTube / Spotify / Bandcamp / Apple Music)</label>
                <input 
                  type="url"
                  value={formData.official_link}
                  onChange={e => setFormData({ ...formData, official_link: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="pv-admin-input"
                />
              </div>

              <div className="pv-admin-form-group">
                <label>Official Embed URL (YouTube embed or audio player embed)</label>
                <input 
                  type="url"
                  value={formData.embed_url}
                  onChange={e => setFormData({ ...formData, embed_url: e.target.value })}
                  placeholder="https://www.youtube-nocookie.com/embed/..."
                  className="pv-admin-input"
                />
              </div>

              {/* Direct Audio Source & File Upload */}
              <div className="pv-admin-form-row">
                <div className="pv-admin-form-group" style={{ flex: 2 }}>
                  <label>Direct Audio File URL (optional)</label>
                  <input 
                    type="text"
                    value={formData.audio_url}
                    onChange={e => setFormData({ ...formData, audio_url: e.target.value })}
                    placeholder="/audio/recording.mp3 or https://..."
                    className="pv-admin-input"
                  />
                </div>
                <div className="pv-admin-form-group" style={{ flex: 1 }}>
                  <label>Upload Audio File</label>
                  <input 
                    type="file"
                    accept=".mp3,.wav,.ogg,.m4a,.flac"
                    onChange={e => handleFileUpload(e, 'audio')}
                    className="pv-admin-file-input"
                    disabled={isUploading}
                  />
                </div>
              </div>

              {/* Artwork & File Upload */}
              <div className="pv-admin-form-row">
                <div className="pv-admin-form-group" style={{ flex: 2 }}>
                  <label>Artwork Image URL / Path</label>
                  <input 
                    type="text"
                    value={formData.artwork_url}
                    onChange={e => setFormData({ ...formData, artwork_url: e.target.value })}
                    placeholder="/assets/artwork/track.svg"
                    className="pv-admin-input"
                  />
                </div>
                <div className="pv-admin-form-group" style={{ flex: 1 }}>
                  <label>Upload Artwork Image</label>
                  <input 
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    onChange={e => handleFileUpload(e, 'artwork')}
                    className="pv-admin-file-input"
                    disabled={isUploading}
                  />
                </div>
              </div>

              {/* Checkboxes & Order */}
              <div className="pv-admin-form-row" style={{ alignItems: 'center', marginTop: '10px' }}>
                <div className="pv-admin-form-group" style={{ width: '100px' }}>
                  <label>Catalogue Order</label>
                  <input 
                    type="number"
                    value={formData.order_index}
                    onChange={e => setFormData({ ...formData, order_index: Number(e.target.value) })}
                    className="pv-admin-input"
                  />
                </div>

                <div className="pv-admin-checkbox-group">
                  <label>
                    <input 
                      type="checkbox"
                      checked={formData.is_featured}
                      onChange={e => setFormData({ ...formData, is_featured: e.target.checked })}
                    />
                    Mark as Featured Track
                  </label>
                </div>

                <div className="pv-admin-checkbox-group">
                  <label>
                    <input 
                      type="checkbox"
                      checked={formData.is_published}
                      onChange={e => setFormData({ ...formData, is_published: e.target.checked })}
                    />
                    Publish to Public Sound Library
                  </label>
                </div>
              </div>

              <div className="pv-admin-modal-actions">
                <button 
                  type="button" 
                  className="pv-admin-btn pv-admin-btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="pv-admin-btn pv-admin-btn-primary"
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading Media...' : editingTrack ? 'Save Changes' : 'Create Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 
        Delete Confirmation Modal
      */}
      {deleteConfirmTrack && (
        <div className="pv-admin-modal-backdrop" onClick={() => setDeleteConfirmTrack(null)}>
          <div className="pv-admin-modal-card pv-admin-confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="pv-admin-modal-header">
              <h2>Confirm Track Deletion</h2>
              <button className="pv-admin-modal-close" onClick={() => setDeleteConfirmTrack(null)}>✕</button>
            </div>
            <div className="pv-admin-confirm-body">
              <p>
                Are you sure you want to permanently delete track <strong>"{deleteConfirmTrack.title}"</strong> ({deleteConfirmTrack.artist})?
              </p>
              <p className="pv-admin-warning-text">
                This action cannot be undone. Public library visitors will no longer see this recording.
              </p>
            </div>
            <div className="pv-admin-modal-actions">
              <button 
                className="pv-admin-btn pv-admin-btn-secondary"
                onClick={() => setDeleteConfirmTrack(null)}
              >
                Cancel
              </button>
              <button 
                className="pv-admin-btn pv-admin-btn-danger"
                onClick={handleDeleteTrack}
              >
                Yes, Delete Track
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
