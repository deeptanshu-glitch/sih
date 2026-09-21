import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Clock, 
  PlayCircle, 
  CheckCircle2, 
  AlertTriangle, 
  FlaskConical, 
  Scale, 
  ShieldCheck,
  Building2,
  RefreshCw,
  FileText,
  Inbox
} from 'lucide-react';
import StatCard from '../common/StatCard';
import EvaluationQueue from './EvaluationQueue';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardStats, fetchApplications, claimEvaluation } from '../../services/api';

export default function EvaluatorDashboard({
  onStartEvaluation,
  onRequestCorrection,
  onSubmitForReview,
  onOpenReport,
  onOpenDetailsModal,
  onSelectTab,
}) {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [availablePool, setAvailablePool] = useState([]);
  const [activeViewTab, setActiveViewTab] = useState('ALL'); // 'ALL' | 'ASSIGNED' | 'POOL'
  const [loading, setLoading] = useState(false);
  const [claimLoadingId, setClaimLoadingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, allApps] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications({}),
      ]);
      setStats(statsData?.metrics || {});
      const allList = allApps || [];
      setApplications(allList);
      const pool = allList.filter((a) => !a.assignedInspectorId || a.assignedOfficer === 'Unassigned' || a.status === 'SUBMITTED');
      setAvailablePool(pool);
    } catch (err) {
      console.error('Failed to load inspector dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClaim = async (app) => {
    const appId = app.id || app._id || app.applicationId || app.applicationNumber;
    setClaimLoadingId(appId);
    try {
      const updated = await claimEvaluation(appId);
      setToastMessage(`Application ${app.applicationNumber || appId} successfully claimed!`);
      setTimeout(() => setToastMessage(null), 4000);

      // Directly update local applications state so the card moves immediately without a hard refresh
      setApplications((prev) =>
        prev.map((item) => {
          const itemId = item.id || item._id || item.applicationId || item.applicationNumber;
          if (itemId === appId) {
            return {
              ...item,
              ...(updated || {}),
              assignedInspectorId: currentUserId,
              assignedTo: currentUserId,
              assignedOfficer: currentUser?.name || 'Testing Engineer',
              status: updated?.status || 'UNDER_EVALUATION',
            };
          }
          return item;
        })
      );

      // Await fresh sync with backend
      await loadData();

      // Switch to My Claimed / Assigned tab
      setActiveViewTab('ASSIGNED');

      if (onStartEvaluation) {
        onStartEvaluation(updated || app);
      }
    } catch (err) {
      alert(err.message || 'Failed to claim application');
    } finally {
      setClaimLoadingId(null);
    }
  };

  const currentUserId = currentUser?.id || currentUser?.userId;
  const myAssignedApps = applications.filter((a) => {
    const inspId = a.assignedInspectorId?._id || a.assignedInspectorId;
    return inspId && (inspId === currentUserId || inspId.toString() === currentUserId?.toString());
  });

  const poolApps = applications.filter((a) => !a.assignedInspectorId || a.assignedOfficer === 'Unassigned');

  const displayedApps = activeViewTab === 'ASSIGNED'
    ? myAssignedApps
    : activeViewTab === 'POOL'
    ? poolApps
    : applications;

  const assignedCount = myAssignedApps.length;
  const poolCount = poolApps.length;
  const pendingCount = displayedApps.filter((a) => a.status === 'UNDER_EVALUATION' || a.status === 'SUBMITTED').length;
  const inProgressCount = displayedApps.filter((a) => a.status === 'TESTING' || a.status === 'IN_PROGRESS').length;
  const completedCount = displayedApps.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'APPROVED').length;

  return (
    <div className="space-y-5">
      {/* Official Officer Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#003366]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 text-[#003366] border border-blue-200">
            <FlaskConical className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Testing Inspector / Verification Officer Workbench
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#003366] border border-blue-300 uppercase">
                Metrological Verification Bench
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Officer: <strong>{currentUser?.name || 'Er. Verification Officer'}</strong> • {currentUser?.organization || 'National Metrology Laboratory'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Inspection Queue"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Deterministic Engine</div>
            <span className="font-mono text-xs text-[#003366] font-bold bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              OIML R 76-1:2006 Engine
            </span>
          </div>
        </div>
      </div>

      {/* 4 Inspector Metrics Cards with 4px Top Border Color Coding */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#003366]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">My Assigned Models</p>
          <p className="text-2xl font-black text-[#003366] mt-1">{assignedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Assigned to you</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-amber-500">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Available Pool</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{poolCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Unassigned / Claimable</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-blue-500">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">In Active Testing</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{inProgressCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Test bench open</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#138808]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Completed / Evaluated</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{completedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Submitted for review</p>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-md text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Available Pool / Assigned Work View Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveViewTab('ALL')}
          className={`px-3.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
            activeViewTab === 'ALL'
              ? 'bg-[#003366] text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
          }`}
        >
          All Applications ({applications.length})
        </button>
        <button
          onClick={() => setActiveViewTab('POOL')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
            activeViewTab === 'POOL'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-amber-700 border border-amber-300 hover:bg-amber-50'
          }`}
        >
          <Inbox className="w-3.5 h-3.5" />
          <span>Available Pool ({poolCount})</span>
        </button>
        <button
          onClick={() => setActiveViewTab('ASSIGNED')}
          className={`px-3.5 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
            activeViewTab === 'ASSIGNED'
              ? 'bg-[#003366] text-white shadow-xs'
              : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
          }`}
        >
          My Claimed / Assigned ({assignedCount})
        </button>
      </div>

      {/* Evaluation Work Queue Component */}
      <EvaluationQueue
        applications={displayedApps}
        loading={loading}
        onStartEvaluation={onStartEvaluation}
        onRequestCorrection={onRequestCorrection}
        onSubmitForReview={onSubmitForReview}
        onOpenReport={onOpenReport}
        onOpenDetailsModal={onOpenDetailsModal}
        onClaimEvaluation={handleClaim}
        claimLoadingId={claimLoadingId}
        currentUserId={currentUserId}
      />
    </div>
  );
}
