import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Building2, 
  Mail, 
  ShieldCheck, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Edit3,
  RefreshCw,
  Phone
} from 'lucide-react';
import { fetchUsers, createUser, updateUser, toggleUserStatus, deleteUser } from '../../services/api';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'inspector',
    organization: '',
    designation: '',
    phone: '',
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      if (res && res.data) {
        setUsers(res.data);
        setTotalPages(res.meta?.totalPages || 1);
        setTotalCount(res.meta?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter, statusFilter, page]);

  const handleToggleStatus = async (id) => {
    try {
      await toggleUserStatus(id);
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await deleteUser(id);
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    try {
      await createUser(formData);
      setFormSuccess('User account successfully provisioned.');
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'inspector',
        organization: '',
        designation: '',
        phone: '',
      });
      setTimeout(() => {
        setIsAddModalOpen(false);
        setFormSuccess('');
        loadUsers();
      }, 1000);
    } catch (err) {
      setFormError(err.message || 'Failed to create user');
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">System Admin</span>;
      case 'manufacturer':
      case 'applicant':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Manufacturer / Applicant</span>;
      case 'inspector':
      case 'engineer':
      case 'evaluator':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Metrology Inspector</span>;
      case 'approving_authority':
      case 'reviewer':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Approving Authority</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{role}</span>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#003366]" />
            National Metrology User Directory & Role-Based Access Control
          </h2>
          <p className="text-xs text-slate-500">
            Real-time management of administrative, manufacturer, inspector, and approving authority credentials ({totalCount} Total)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            <span>Provision New User</span>
          </button>
          <button
            onClick={loadUsers}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Users"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Controls (Show entries + Search) & Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
          {/* Top Left: Show [ 10 ˅ ] entries */}
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Show</span>
            <select
              value={10}
              onChange={() => {}}
              className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-600">entries</span>
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
              (Total {totalCount} records)
            </span>
          </div>

          {/* Top Right: Search: [ input box ] */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Search:</span>
            <div className="relative">
              <input
                type="text"
                placeholder="Search user, email, role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] w-48 sm:w-64"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Filter Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="manufacturer">Manufacturer</option>
              <option value="inspector">Inspector</option>
              <option value="approving_authority">Approving Authority</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="false">Deactivated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-[#003366] text-white uppercase text-[11px] tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Officer / User Name</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Assigned Role</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Organization & Designation</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>System Status</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-600">
                    <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-blue-50 text-[#003366] mb-2 animate-spin">
                      <Users className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-xs text-slate-800">Loading user directory from MongoDB...</p>
                    <p className="text-[11px] text-slate-400">Fetching authenticated accounts</p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-slate-600">
                    <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                    <p className="text-xs text-slate-400 mt-1">No user accounts found matching the current search and role criteria.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id || u._id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <div className="font-bold text-slate-950">{u.name || 'Unnamed'}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-400" />
                        {u.email}
                      </div>
                      {u.phone && (
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5" />
                          {u.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {getRoleBadge(u.role)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#003366]">{u.organization || 'General Directorate'}</div>
                      <div className="text-[11px] text-slate-500">{u.designation || 'Metrology Staff'}</div>
                    </td>
                    <td className="px-4 py-3">
                      {u.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          <XCircle className="w-3 h-3 text-rose-600" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleToggleStatus(u.id || u._id)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                            u.isActive !== false
                              ? 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                          }`}
                          title={u.isActive !== false ? 'Deactivate User' : 'Activate User'}
                        >
                          {u.isActive !== false ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDelete(u.id || u._id)}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 transition-all cursor-pointer border border-transparent hover:border-rose-200"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages} ({totalCount} Records)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Provision User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#003366]" />
                Provision Statutory User Account
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-2.5 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="mb-3 p-2.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Er. Rajiv Sharma"
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@legalmetrology.gov.in"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Statutory Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] bg-white"
                  >
                    <option value="admin">Lab Administrator (Admin)</option>
                    <option value="manufacturer">Manufacturer / Applicant</option>
                    <option value="inspector">Testing Inspector</option>
                    <option value="approving_authority">Approving Authority</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91-XXXXXXXXXX"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Organization / Department</label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  placeholder="e.g. National Legal Metrology Laboratory"
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g. Senior Verification Officer"
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#003366] hover:bg-[#002244] text-white font-bold cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
