import React, { useState, useEffect } from 'react';

export default function WebsiteView({ token, showToast }) {
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const mapped = Object.fromEntries(data.settings.map(s => [s.key, s.value]));
        setSettings(mapped);
      } else {
        showToast(data.error || 'Failed to load website settings', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [token]);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Website configuration saved successfully!', 'success');
      } else {
        showToast(data.error || 'Failed to update settings', 'error');
      }
    } catch (err) {
      showToast('Network error while saving settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="pv-admin-loading-container">
        <div className="pv-admin-spinner" />
        <p>Loading website configuration...</p>
      </div>
    );
  }

  const isAnnouncementActive = settings.announcement_banner_active === 'true';

  return (
    <div className="pv-admin-view-content">
      {/* Header */}
      <div className="pv-admin-view-header">
        <div>
          <h2 className="pv-admin-view-title">Website Content &amp; Channels</h2>
          <p className="pv-admin-view-sub">Manage studio concierge channels, public operating hours, and active announcements.</p>
        </div>
        <button 
          className="pv-admin-btn-primary" 
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? 'Saving Changes...' : 'Save Configuration'}
        </button>
      </div>

      <form onSubmit={handleSave} className="pv-admin-settings-form">
        {/* Section 1: Announcement Banner */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128227; Public Announcement Banner</h3>
            <label className="switch-toggle-label">
              <input
                type="checkbox"
                checked={isAnnouncementActive}
                onChange={(e) => handleChange('announcement_banner_active', e.target.checked ? 'true' : 'false')}
              />
              <span className="toggle-slider" />
              <span className="toggle-text">{isAnnouncementActive ? 'Banner Active' : 'Banner Inactive'}</span>
            </label>
          </div>
          
          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label>Announcement Message</label>
            <input
              type="text"
              placeholder="e.g., Spring 2026 Sound Sanctuary Retreat reservations are now open."
              value={settings.announcement_text || ''}
              onChange={(e) => handleChange('announcement_text', e.target.value)}
            />
            <span className="input-hint">Displayed prominently when active across the sanctuary.</span>
          </div>

          {/* Live Preview */}
          {isAnnouncementActive && (
            <div className="announcement-live-preview">
              <span className="preview-tag">LIVE BANNER PREVIEW:</span>
              <div className="banner-box">
                <span className="banner-sparkle">&#10022;</span>
                <span>{settings.announcement_text || 'Announcement message preview...'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Studio Concierge & Contact Channels */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128222; Studio Concierge Channels</h3>
          </div>

          <div className="form-grid-2col">
            <div className="form-group">
              <label>Studio Contact &amp; WhatsApp Phone</label>
              <input
                type="text"
                value={settings.studio_phone || ''}
                onChange={(e) => handleChange('studio_phone', e.target.value)}
              />
              <span className="input-hint">Displayed on /contact and in the sanctuary footer.</span>
            </div>

            <div className="form-group">
              <label>Concierge Official Email</label>
              <input
                type="email"
                value={settings.studio_email || ''}
                onChange={(e) => handleChange('studio_email', e.target.value)}
              />
              <span className="input-hint">Direct mail dispatch target.</span>
            </div>

            <div className="form-group">
              <label>Sanctuary Operating Hours</label>
              <input
                type="text"
                value={settings.studio_hours || ''}
                onChange={(e) => handleChange('studio_hours', e.target.value)}
              />
              <span className="input-hint">e.g., Monday – Saturday: 7:00 AM – 7:30 PM IST</span>
            </div>

            <div className="form-group">
              <label>Lead Practitioner Designation</label>
              <input
                type="text"
                value={settings.lead_practitioner || ''}
                onChange={(e) => handleChange('lead_practitioner', e.target.value)}
              />
              <span className="input-hint">Lead Yoga Teacher &amp; Healer name.</span>
            </div>
          </div>
        </div>

        {/* Section 3: Brand Identity Metadata */}
        <div className="pv-admin-panel-card">
          <div className="panel-card-header">
            <h3>&#128394; Studio Brand Metadata</h3>
          </div>

          <div className="form-group">
            <label>Studio Brand Name</label>
            <input
              type="text"
              value={settings.site_name || ''}
              onChange={(e) => handleChange('site_name', e.target.value)}
            />
          </div>
        </div>

        <div className="form-submit-row">
          <button type="submit" className="pv-admin-btn-primary" disabled={isSaving}>
            {isSaving ? 'Saving Changes...' : 'Save All Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
