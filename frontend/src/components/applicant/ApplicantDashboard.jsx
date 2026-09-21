import React, { useState, useEffect } from 'react';
import { 
  FolderKanban, 
  FileText, 
  Send, 
  RotateCw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  PlusCircle,
  Building2,
  Clock,
  Scale,
  ShieldCheck,
  RefreshCw,
  Eye,
  Award
} from 'lucide-react';
import StatCard from '../common/StatCard';
import ApplicationTracker from './ApplicationTracker';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardStats, fetchApplications, submitApplication } from '../../services/api';

export default function ApplicantDashboard({
  onOpenCreateModal,
  onOpenReport,
  onOpenCorrectionModal,
  onOpenDetailsModal,
  onSelectTab,
}) {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTrackApp, setSelectedTrackApp] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, appsData] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications(),
      ]);
      setStats(statsData?.metrics || {});
      setApplications(appsData || []);
      if (appsData && appsData.length > 0 && !selectedTrackApp) {
        setSelectedTrackApp(appsData[0]);
      }
    } catch (err) {
      console.error('Failed to load manufacturer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (appId) => {
    if (!window.confirm('Are you sure you want to submit this application for official government evaluation?')) return;
    try {
      await submitApplication(appId);
      loadData();
    } catch (err) {
      alert(err.message || 'Submission failed');
    }
  };

  const totalApps = stats?.totalApplications || applications.length;
  const draftApps = stats?.drafts || 0;
  const submittedApps = stats?.submitted || 0;
  const underEvalApps = stats?.underEvaluation || 0;
  const pendingReviewApps = stats?.pendingReview || 0;
  const correctionApps = stats?.correctionRequired || 0;
  const approvedApps = stats?.approved || 0;
  const rejectedApps = stats?.rejected || 0;

  return (
    <div className="space-y-5">
      {/* Top Government Welcome & Action Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#003366]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 text-[#003366] border border-blue-200">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Manufacturer / Applicant NAWI Portal
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#003366] border border-blue-300 uppercase">
                Authorized Manufacturer
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Organization: <strong>{currentUser?.organization || currentUser?.name || 'Authorized Legal Manufacturer'}</strong> • Portal Contact: {currentUser?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadData}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#003366] text-xs font-bold text-white hover:bg-[#002244] transition-all shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-amber-300" />
            <span>Apply for NAWI Model Approval</span>
          </button>
        </div>
      </div>

      {/* 7 Summary Cards with 4px Top Border Color Coding */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-[#003366]">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Applications</p>
          <p className="text-xl font-black text-[#003366] mt-1">{totalApps}</p>
          <p className="text-[10px] text-slate-400">Total submitted</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-slate-400">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Drafts</p>
          <p className="text-xl font-black text-slate-700 mt-1">{draftApps}</p>
          <p className="text-[10px] text-slate-400">Unsubmitted</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-blue-500">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Submitted</p>
          <p className="text-xl font-black text-blue-700 mt-1">{submittedApps}</p>
          <p className="text-[10px] text-slate-400">In Admin Queue</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[10px] font-bold text-slate-500 uppercase">In Testing</p>
          <p className="text-xl font-black text-amber-600 mt-1">{underEvalApps}</p>
          <p className="text-[10px] text-slate-400">Inspector bench</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Corrections</p>
          <p className="text-xl font-black text-amber-700 mt-1">{correctionApps}</p>
          <p className="text-[10px] text-slate-400">Action required</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-[#138808]">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Approved</p>
          <p className="text-xl font-black text-emerald-700 mt-1">{approvedApps}</p>
          <p className="text-[10px] text-slate-400">Certified models</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs border-t-4 border-t-[#DC2626]">
          <p className="text-[10px] font-bold text-slate-500 uppercase">Rejected</p>
          <p className="text-xl font-black text-rose-700 mt-1">{rejectedApps}</p>
          <p className="text-[10px] text-slate-400">Non-compliant</p>
        </div>
      </div>

      {/* Applications Table & Workflow Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Applications Roster */}
        <div className="lg:col-span-2 rounded-lg border border-slate-300 bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#003366]" />
              My NAWI Model Approval Applications
            </h3>
            <span className="text-xs text-slate-500">Live Database Records ({applications.length})</span>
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
                  placeholder="Filter applications..."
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
                      <span>Application #</span>
                      <span className="text-blue-200 text-xs font-mono">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                    <div className="flex items-center justify-between gap-1">
                      <span>Instrument Model</span>
                      <span className="text-blue-200 text-xs font-mono">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                    <div className="flex items-center justify-between gap-1">
                      <span>Capacity / Class</span>
                      <span className="text-blue-200 text-xs font-mono">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                    <div className="flex items-center justify-between gap-1">
                      <span>Status</span>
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
                        <Building2 className="w-5 h-5" />
                      </div>
                      <p className="font-bold text-xs text-slate-800">Loading manufacturer applications...</p>
                      <p className="text-[11px] text-slate-400">Fetching records from MongoDB</p>
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-10 text-slate-600">
                      <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                      <p className="text-xs text-slate-400 mt-1">
                        No applications submitted yet. Click "Apply for NAWI Model Approval" to start.
                      </p>
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => {
                    const inst = app.instrumentId || app.instrument || {};
                    const isSelected = selectedTrackApp && (selectedTrackApp.id || selectedTrackApp._id) === (app.id || app._id);
                    return (
                      <tr 
                        key={app.id || app._id} 
                        onClick={() => setSelectedTrackApp(app)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/90 font-medium' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-4 py-3 font-mono font-bold text-[#003366]">
                          {app.applicationNumber || 'DRAFT'}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {inst.modelName || 'Electronic Scale'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-slate-700">Class {inst.accuracyClass || 'III'}</span>
                          <span className="text-slate-400 text-[10px] block">Max {inst.maxCapacity || 15000}{inst.unit || 'g'}</span>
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
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
                              CORRECTION REQUIRED
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                              {app.status}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {app.status === 'DRAFT' && (
                              <button
                                onClick={() => handleSubmit(app.id || app._id)}
                                className="px-2.5 py-1 rounded bg-[#003366] text-white hover:bg-[#002244] font-bold text-[11px] cursor-pointer"
                              >
                                Submit
                              </button>
                            )}
                            {app.status === 'CORRECTION_REQUIRED' && (
                              <button
                                onClick={() => onOpenCorrectionModal(app)}
                                className="px-2.5 py-1 rounded bg-amber-600 text-white hover:bg-amber-700 font-bold text-[11px] cursor-pointer"
                              >
                                Respond
                              </button>
                            )}
                            {app.status === 'APPROVED' && (
                              <button
                                onClick={() => onOpenReport(app)}
                                className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 font-bold text-[11px] cursor-pointer flex items-center gap-1"
                              >
                                <Award className="w-3 h-3" /> Certificate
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

        {/* Right: Live Lifecycle Tracker for Selected Application */}
        <div className="rounded-lg border border-slate-200 bg-white shadow-xs p-4">
          <div className="border-b border-slate-200 pb-3 mb-3">
            <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#003366]" />
              Application Lifecycle Tracker
            </h3>
            <p className="text-[11px] text-slate-500">
              Selected: <strong className="text-slate-800">{selectedTrackApp?.applicationNumber || 'None'}</strong>
            </p>
          </div>

          {selectedTrackApp ? (
            <ApplicationTracker application={selectedTrackApp} />
          ) : (
            <p className="text-xs text-slate-400 text-center py-10">Select an application on the left to track its live government statutory progress.</p>
          )}
        </div>
      </div>
    </div>
  );
}
