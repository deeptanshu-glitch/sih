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
  FileText
} from 'lucide-react';
import StatCard from '../common/StatCard';
import EvaluationQueue from './EvaluationQueue';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardStats, fetchApplications } from '../../services/api';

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
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, appsData] = await Promise.all([
        fetchDashboardStats(),
        fetchApplications({ myAssigned: 'true' }),
      ]);
      setStats(statsData?.metrics || {});
      // If no assigned filtered, fetch all to allow inspector to pick up any active application
      if (appsData && appsData.length > 0) {
        setApplications(appsData);
      } else {
        const allApps = await fetchApplications();
        setApplications(allApps || []);
      }
    } catch (err) {
      console.error('Failed to load inspector dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const assignedCount = stats?.assigned || applications.length;
  const pendingCount = stats?.pending || applications.filter((a) => a.status === 'UNDER_EVALUATION' || a.status === 'SUBMITTED').length;
  const inProgressCount = stats?.inProgress || applications.filter((a) => a.status === 'TESTING' || a.status === 'IN_PROGRESS').length;
  const completedCount = stats?.completed || applications.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'APPROVED').length;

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
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Assigned Models</p>
          <p className="text-2xl font-black text-[#003366] mt-1">{assignedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Total assigned</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Awaiting Testing</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Pending setup</p>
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

      {/* Evaluation Work Queue Component */}
      <EvaluationQueue
        applications={applications}
        onStartEvaluation={onStartEvaluation}
        onRequestCorrection={onRequestCorrection}
        onSubmitForReview={onSubmitForReview}
        onOpenReport={onOpenReport}
        onOpenDetailsModal={onOpenDetailsModal}
      />
    </div>
  );
}
