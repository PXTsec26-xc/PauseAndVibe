import React, { useState, useEffect } from 'react';

export default function UsersView({ token, currentUser, showToast }) {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    role: 'admin',
    status: 'active',
    password: ''
  });

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (roleFilter) params.append('role', roleFilter);
      if (statusFilter) params.append('status', statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      } else {
        showToast(data.error || 'Failed to fetch users', 'error');
      }
    } catch (err) {
      showToast('Network error while retrieving users', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchQuery, roleFilter, statusFilter, token]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) {
      showToast('Username, email, and password are required', 'error');
      return;
    }

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`User ${formData.username} created successfully!`, 'success');
        setIsAddModalOpen(false);
        setFormData({ username: '', email: '', fullName: '', role: 'admin', status: 'active', password: '' });
        fetchUsers();
      } else {
        showToast(data.error || 'Failed to create user', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`User ${editingUser.username} updated.`, 'success');
        setEditingUser(null);
        fetchUsers();
      } else {
        showToast(data.error || 'Failed to update user', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;

    try {
      const res = await fetch(`/api/admin/users/${deleteConfirmUser.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        showToast(`User account #${deleteConfirmUser.id} deleted.`, 'success');
        setDeleteConfirmUser(null);
        fetchUsers();
      } else {
        showToast(data.error || 'Failed to delete user', 'error');
      }
    } catch (err) {
      showToast('Error communicating with server', 'error');
    }
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setFormData({
      username: u.username,
      email: u.email,
      fullName: u.full_name || '',
      role: u.role,
      status: u.status,
      password: ''
    });
  };

  const isSuperAdmin = currentUser && currentUser.role === 'super_admin';

  return (
    <div className="pv-admin-view-content">
      {/* Header */}
      <div className="pv-admin-view-header">
        <div>
          <h2 className="pv-admin-view-title">User &amp; Access Management</h2>
          <p className="pv-admin-view-sub">Manage studio practitioners, staff permissions, and role-based access control.</p>
        </div>
        {isSuperAdmin && (
          <button className="pv-admin-btn-primary" onClick={() => {
            setFormData({ username: '', email: '', fullName: '', role: 'admin', status: 'active', password: '' });
            setIsAddModalOpen(true);
          }}>
            + Add New User
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="pv-admin-filter-bar">
        <div className="filter-search-box">
          <span className="search-icon">&#128269;</span>
          <input
            type="text"
            placeholder="Search by username, email, or full name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-select-group">
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="content_manager">Content Manager</option>
            <option value="support_manager">Support Manager</option>
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="pv-admin-table-card">
        {isLoading ? (
          <div className="pv-admin-loading-container">
            <div className="pv-admin-spinner" />
            <p>Loading user registry...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="pv-admin-empty-state">
            <span className="empty-icon">&#128101;</span>
            <h4>No Users Found</h4>
            <p>No administrative users match the current search or filter criteria.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="pv-admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Last Login</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="user-cell">
                        <span className="user-avatar-dot" />
                        <div>
                          <strong>{u.username}</strong>
                          <span className="user-subname">{u.full_name || 'Staff Member'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`pv-badge role-${u.role}`}>
                        {u.role.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`pv-badge status-${u.status}`}>
                        {u.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>{u.last_login_at ? new Date(u.last_login_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Never'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-action-btns">
                        <button className="table-btn-edit" onClick={() => openEditModal(u)}>
                          Edit
                        </button>
                        {isSuperAdmin && u.id !== currentUser.id && (
                          <button className="table-btn-delete" onClick={() => setDeleteConfirmUser(u)}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card">
            <div className="modal-header">
              <h3>Create Administrative Account</h3>
              <button className="modal-close-btn" onClick={() => setIsAddModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleCreateUser} className="pv-admin-modal-form">
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., maya_healer"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g., maya@pauseandvibe.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Full Name / Title</label>
                <input
                  type="text"
                  placeholder="e.g., Maya Patel (Senior Yoga Practitioner)"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label>Role</label>
                  <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                    <option value="admin">Admin</option>
                    <option value="content_manager">Content Manager</option>
                    <option value="support_manager">Support Manager</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Initial Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Initial Password * (minimum 8 characters)</label>
                <input
                  type="password"
                  required
                  placeholder="Secure temporary password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="pv-admin-btn-secondary" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="pv-admin-btn-primary">
                  Save User Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card">
            <div className="modal-header">
              <h3>Edit User: {editingUser.username}</h3>
              <button className="modal-close-btn" onClick={() => setEditingUser(null)}>&times;</button>
            </div>
            <form onSubmit={handleUpdateUser} className="pv-admin-modal-form">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Full Name / Title</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label>Role</label>
                  <select 
                    value={formData.role} 
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    disabled={!isSuperAdmin && editingUser.role === 'super_admin'}
                  >
                    <option value="admin">Admin</option>
                    <option value="content_manager">Content Manager</option>
                    <option value="support_manager">Support Manager</option>
                    {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select 
                    value={formData.status} 
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    disabled={editingUser.id === currentUser.id}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Reset Password (Leave blank to keep current password)</label>
                <input
                  type="password"
                  placeholder="Enter new password if resetting"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="pv-admin-btn-secondary" onClick={() => setEditingUser(null)}>
                  Cancel
                </button>
                <button type="submit" className="pv-admin-btn-primary">
                  Update User Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="pv-admin-modal-backdrop">
          <div className="pv-admin-modal-card confirm-card">
            <div className="modal-header danger-header">
              <h3>Confirm Permanent Account Deletion</h3>
              <button className="modal-close-btn" onClick={() => setDeleteConfirmUser(null)}>&times;</button>
            </div>
            <div className="confirm-body">
              <p>
                Are you sure you want to permanently delete user account{' '}
                <strong>{deleteConfirmUser.username}</strong> ({deleteConfirmUser.email})?
              </p>
              <p className="warning-sub">
                This action cannot be undone. All active sessions associated with this account will be terminated immediately.
              </p>
            </div>
            <div className="modal-actions">
              <button className="pv-admin-btn-secondary" onClick={() => setDeleteConfirmUser(null)}>
                Cancel
              </button>
              <button className="pv-admin-btn-danger" onClick={handleDeleteUser}>
                Permanently Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
