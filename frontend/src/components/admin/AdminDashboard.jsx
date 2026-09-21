import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  FolderKanban, 
  FileText, 
  Send, 
  RotateCw, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Scale,
  Sliders,
  History,
  Activity,
  UserCheck,
  RefreshCw
} from 'lucide-react';
import StatCard from '../common/StatCard';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardStats, fetchApplications, assignInspector, fetchUsers } from '../../services/api';

export default function AdminDashboard({ onSelectTab, onOpenReport }) {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(false);

  // Assign inspector modal state
  const [assignModalApp, setAssignModalApp] = useState(null);
  const [selectedInspectorId, setSelectedInspectorId] = useState('');
  const [assignError, setAssignError] = useState('');
  const [assignSuccess, setAssignSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, appsData, usersData] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications(),
        fetchUsers({ role: 'inspector' }),
      ]);
      setStats(statsData?.metrics || {});
      setApplications(appsData || []);
      setInspectors(usersData?.data || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModalApp || !selectedInspectorId) return;
    setAssignError('');
    setAssignSuccess('');

    try {
      const selectedInsp = inspectors.find((i) => (i.id || i._id) === selectedInspectorId);
      await assignInspector(
        assignModalApp.id || assignModalApp._id,
        selectedInspectorId,
        selectedInsp?.name || 'Assigned Metrologist'
      );
      setAssignSuccess('Inspector assigned successfully.');
      setTimeout(() => {
        setAssignModalApp(null);
        setAssignSuccess('');
        loadData();
      }, 1000);
    } catch (err) {
      setAssignError(err.message || 'Failed to assign inspector');
    }
  };

  const totalUsers = stats?.totalUsers || 0;
  const totalApps = stats?.totalApplications || applications.length;
  const pendingEval = stats?.pendingEvaluations || 0;
  const pendingReview = stats?.pendingReviews || 0;
  const approved = stats?.approved || 0;
  const rejected = stats?.rejected || 0;

  return (
    <div className="space-y-5">
      {/* Admin Government Header Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#003366]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 text-[#003366] border border-blue-200">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                National Metrology Administrator Executive Console
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#003366] border border-blue-300 uppercase">
                Admin Control Active
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged in as: <strong>{currentUser?.name || currentUser?.email}</strong> • Ministry of Consumer Affairs & Legal Metrology Directorate
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Live Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => onSelectTab('rules')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-xs font-bold text-[#003366] shadow-xs cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-800" />
            <span>OIML Rule Studio</span>
          </button>
          <button
            onClick={() => onSelectTab('users')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#003366] text-xs font-bold text-white hover:bg-[#002244] shadow-xs cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-amber-300" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* Metric Tiles with 4px Top Border Color Coding */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#003366]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Users</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalUsers}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Across all 4 roles</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#003366]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Applications</p>
          <p className="text-2xl font-black text-[#003366] mt-1">{totalApps}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Total model requests</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Evaluation</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{pendingEval}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Requires inspector</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Review</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{pendingReview}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Ready for approval</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#138808]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Approved Models</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{approved}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Certificates issued</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#DC2626]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rejected</p>
          <p className="text-2xl font-black text-rose-700 mt-1">{rejected}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Failed OIML criteria</p>
        </div>
      </div>

      {/* Applications Repository & Inspector Assignment Queue */}
      <div className="rounded-lg border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#003366]" />
              Model Approval Applications &amp; Assignment Queue
            </h3>
            <p className="text-xs text-slate-500">
              Live status transitions and testing officer assignments across India ({applications.length} Total)
            </p>
          </div>
          <button
            onClick={() => onSelectTab('applications')}
            className="text-xs text-[#003366] hover:underline font-bold"
          >
            View Full Repository →
          </button>
        </div>

        {/* Table Controls (Show entries + Search) */}
        <div className="p-3 bg-slate-50 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs text-slate-700 select-none">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-slate-600">Show</span>
              <select
                value={10}
                onChange={() => {}}
                className="bg-white border border-slate-300 rounded px-2 py-0.5 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
              <span className="font-medium text-slate-600">entries</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">Search:</span>
              <input
                type="text"
                placeholder="Search queue records..."
                className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] w-40 sm:w-48"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-[#003366] text-white uppercase text-[11px] tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Application / Report #</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Manufacturer &amp; Model</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Accuracy Class</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Assigned Inspector</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Statutory Status</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-600">
                    <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-blue-50 text-[#003366] mb-2 animate-spin">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-xs text-slate-800">Loading national applications repository...</p>
                    <p className="text-[11px] text-slate-400">Querying live MongoDB records</p>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-600">
                    <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                    <p className="text-xs text-slate-400 mt-1">No model approval applications currently registered in the database.</p>
                  </td>
                </tr>
              ) : (
                applications.slice(0, 8).map((app) => {
                  const inst = app.instrumentId || app.instrument || {};
                  const mfr = inst.manufacturerId || {};
                  return (
                    <tr key={app.id || app._id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-[#003366]">
                        {app.applicationNumber || app.reportNumber || 'IND-APP-2026'}
                        <span className="block text-[10px] text-slate-400 font-sans font-normal">
                          {app.evaluationType || 'pattern_approval'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{inst.modelName || 'Weighing Instrument'}</div>
                        <div className="text-[11px] text-slate-500">{mfr.name || app.applicantName || 'Registered Manufacturer'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 text-slate-800 border border-slate-300">
                          Class {inst.accuracyClass || 'III'} (Max {inst.maxCapacity || 15000}{inst.unit || 'g'})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{app.assignedOfficer || 'Unassigned'}</div>
                        {app.assignedInspectorId && (
                          <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Assigned
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {app.status === 'APPROVED' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            APPROVED
                          </span>
                        ) : app.status === 'REJECTED' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            REJECTED
                          </span>
                        ) : app.status === 'CORRECTION_REQUIRED' ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            CORRECTION REQUIRED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            {app.status}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {(!app.assignedInspectorId || app.status === 'SUBMITTED') && (
                            <button
                              onClick={() => {
                                setAssignModalApp(app);
                                setSelectedInspectorId(inspectors[0]?.id || inspectors[0]?._id || '');
                              }}
                              className="px-2.5 py-1 rounded bg-[#003366] text-white hover:bg-[#002244] font-bold text-[11px] cursor-pointer shadow-xs"
                            >
                              Assign Inspector
                            </button>
                          )}
                          {app.status === 'APPROVED' && (
                            <button
                              onClick={() => onOpenReport(app)}
                              className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-bold text-[11px] cursor-pointer flex items-center gap-1"
                            >
                              <FileText className="w-3 h-3" /> Certificate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Inspector Modal */}
      {assignModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#003366]" />
                Assign Testing Inspector
              </h3>
              <button
                onClick={() => setAssignModalApp(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {assignError && (
              <div className="mb-3 p-2.5 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs">
                {assignError}
              </div>
            )}
            {assignSuccess && (
              <div className="mb-3 p-2.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs">
                {assignSuccess}
              </div>
            )}

            <div className="mb-4 bg-slate-50 p-3 rounded border border-slate-200 text-xs space-y-1">
              <p><span className="font-bold text-slate-700">Application:</span> {assignModalApp.applicationNumber}</p>
              <p><span className="font-bold text-slate-700">Model:</span> {assignModalApp.instrumentId?.modelName || 'Instrument'}</p>
              <p><span className="font-bold text-slate-700">Applicant:</span> {assignModalApp.applicantName}</p>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Qualified Metrology Inspector *</label>
                <select
                  required
                  value={selectedInspectorId}
                  onChange={(e) => setSelectedInspectorId(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] bg-white text-xs font-semibold"
                >
                  <option value="">-- Choose Testing Inspector --</option>
                  {inspectors.map((insp) => (
                    <option key={insp.id || insp._id} value={insp.id || insp._id}>
                      {insp.name} ({insp.organization || 'Legal Metrology Officer'}) - {insp.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setAssignModalApp(null)}
                  className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#003366] hover:bg-[#002244] text-white font-bold cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
