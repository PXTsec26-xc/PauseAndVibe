import React, { useState, useEffect, useCallback } from 'react';
import AdminLogin from './AdminLogin.jsx';
import DashboardView from './modules/DashboardView.jsx';
import UsersView from './modules/UsersView.jsx';
import ContentView from './modules/ContentView.jsx';
import TracksView from './modules/TracksView.jsx';
import WebsiteView from './modules/WebsiteView.jsx';
import MessagesView from './modules/MessagesView.jsx';
import TestimonialsView from './modules/TestimonialsView.jsx';
import AnalyticsView from './modules/AnalyticsView.jsx';
import SecurityView from './modules/SecurityView.jsx';
import SettingsView from './modules/SettingsView.jsx';

import './Admin.css';

export default function AdminApp() {
  const [token, setToken] = useState(() => localStorage.getItem('pv_admin_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pv_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activeModule, setActiveModule] = useState('dashboard');
  const [isVerifying, setIsVerifying] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === toast?.id ? null : prev));
    }, 4000);
  }, [toast]);

  // Verify session on mount or token change
  useEffect(() => {
    if (!token) {
      setIsVerifying(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success && data.user) {
          setCurrentUser(data.user);
          localStorage.setItem('pv_admin_user', JSON.stringify(data.user));
        } else {
          // Token invalid or expired
          handleLogout();
        }
      } catch (err) {
        console.warn('Session verification network note:', err.message);
      } finally {
        setIsVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleLoginSuccess = (authData) => {
    setToken(authData.token);
    setCurrentUser(authData.user);
    localStorage.setItem('pv_admin_token', authData.token);
    localStorage.setItem('pv_admin_user', JSON.stringify(authData.user));
    showToast(`Welcome back, ${authData.user.fullName || authData.user.username}!`, 'success');
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setToken('');
    setCurrentUser(null);
    localStorage.removeItem('pv_admin_token');
    localStorage.removeItem('pv_admin_user');
    showToast('Logged out securely.', 'info');
  };

  if (isVerifying) {
    return (
      <div className="pv-admin-app pv-admin-loading-screen">
        <div className="pv-admin-spinner"></div>
        <p>Verifying secure sanctuary session...</p>
      </div>
    );
  }

  if (!token || !currentUser) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  // Navigation Items with RBAC definitions
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', roles: ['super_admin', 'admin', 'content_manager', 'support_manager'] },
    { id: 'messages', label: 'Inquiries & Messages', icon: '✉️', roles: ['super_admin', 'admin', 'support_manager'] },
    { id: 'testimonials', label: 'Community Stories', icon: '💬', roles: ['super_admin', 'admin', 'content_manager', 'support_manager'] },
    { id: 'content', label: 'Sanctuary Articles', icon: '📝', roles: ['super_admin', 'admin', 'content_manager'] },
    { id: 'tracks', label: 'Audio Library', icon: '🎵', roles: ['super_admin', 'admin', 'content_manager'] },
    { id: 'website', label: 'Website & Concierge', icon: '🌐', roles: ['super_admin', 'admin'] },
    { id: 'users', label: 'Team & Access', icon: '👥', roles: ['super_admin', 'admin'] },
    { id: 'analytics', label: 'Studio Analytics', icon: '📈', roles: ['super_admin', 'admin'] },
    { id: 'security', label: 'Security & Audit', icon: '🔐', roles: ['super_admin', 'admin'] },
    { id: 'settings', label: 'System Settings', icon: '⚙️', roles: ['super_admin', 'admin'] }
  ];

  const allowedNavItems = NAV_ITEMS.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="pv-admin-app">
      {/* Sidebar Mobile Overlay */}
      {isSidebarOpen && (
        <div className="pv-admin-sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Admin Sidebar */}
      <aside className={`pv-admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="pv-admin-sidebar-header">
          <div className="pv-admin-logo-mark">✧</div>
          <div className="pv-admin-logo-text">
            <span className="pv-admin-logo-title">PAUSE &amp; VIBE</span>
            <span className="pv-admin-logo-subtitle">Admin Sanctuary</span>
          </div>
          <button 
            className="pv-admin-sidebar-close-btn"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close Sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="pv-admin-nav">
          <div className="pv-admin-nav-section-title">ADMINISTRATION</div>
          {allowedNavItems.map((item) => (
            <button
              key={item.id}
              className={`pv-admin-nav-item ${activeModule === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveModule(item.id);
                setIsSidebarOpen(false);
              }}
            >
              <span className="pv-admin-nav-icon">{item.icon}</span>
              <span className="pv-admin-nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pv-admin-sidebar-footer">
          <a href="/" target="_blank" rel="noopener noreferrer" className="pv-admin-public-link">
            <span>↗</span> Visit Public Website
          </a>
        </div>
      </aside>

      {/* Main Administrative Layout Container */}
      <div className="pv-admin-main-wrap">
        {/* Top Navbar */}
        <header className="pv-admin-topbar">
          <div className="pv-admin-topbar-left">
            <button 
              className="pv-admin-menu-toggle"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open Navigation Menu"
            >
              ☰
            </button>
            <div className="pv-admin-breadcrumb">
              <span className="pv-admin-breadcrumb-home">Admin</span>
              <span className="pv-admin-breadcrumb-sep">/</span>
              <span className="pv-admin-breadcrumb-current">
                {NAV_ITEMS.find(i => i.id === activeModule)?.label || 'Overview'}
              </span>
            </div>
          </div>

          <div className="pv-admin-topbar-right">
            <div className="pv-admin-user-pill">
              <div className="pv-admin-avatar">
                {(currentUser.fullName || currentUser.username || 'A')[0].toUpperCase()}
              </div>
              <div className="pv-admin-user-info">
                <span className="pv-admin-user-name">
                  {currentUser.fullName || currentUser.username}
                </span>
                <span className={`pv-admin-role-badge pv-admin-role-${currentUser.role}`}>
                  {currentUser.role.replace('_', ' ')}
                </span>
              </div>
            </div>

            <button 
              className="pv-admin-btn pv-admin-btn-logout" 
              onClick={handleLogout}
              title="End session and log out"
            >
              Logout ⎋
            </button>
          </div>
        </header>

        {/* Viewport Render Active Module */}
        <main className="pv-admin-content-viewport">
          {activeModule === 'dashboard' && (
            <DashboardView 
              token={token} 
              currentUser={currentUser} 
              onNavigate={(mod) => setActiveModule(mod)}
              onShowToast={showToast}
            />
          )}
          {activeModule === 'messages' && (
            <MessagesView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'testimonials' && (
            <TestimonialsView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'content' && (
            <ContentView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'tracks' && (
            <TracksView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'website' && (
            <WebsiteView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'users' && (
            <UsersView token={token} currentUser={currentUser} onShowToast={showToast} />
          )}
          {activeModule === 'analytics' && (
            <AnalyticsView token={token} onShowToast={showToast} />
          )}
          {activeModule === 'security' && (
            <SecurityView 
              token={token} 
              currentUser={currentUser} 
              onShowToast={showToast}
              onLogout={handleLogout}
            />
          )}
          {activeModule === 'settings' && (
            <SettingsView token={token} onShowToast={showToast} />
          )}
        </main>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`pv-admin-toast pv-admin-toast-${toast.type}`}>
          <span className="pv-admin-toast-icon">
            {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
          </span>
          <span className="pv-admin-toast-message">{toast.message}</span>
          <button className="pv-admin-toast-dismiss" onClick={() => setToast(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
