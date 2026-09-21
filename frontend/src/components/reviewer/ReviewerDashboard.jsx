import React, { useState, useEffect } from 'react';
import { 
  Stamp, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileCheck, 
  Building2, 
  Scale, 
  ShieldCheck,
  RefreshCw,
  Award,
  FileText
} from 'lucide-react';
import StatCard from '../common/StatCard';
import ReviewQueue from './ReviewQueue';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardStats, fetchApplications } from '../../services/api';

export default function ReviewerDashboard({
  onOpenReviewScreen,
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
        fetchApplications(),
      ]);
      setStats(statsData?.metrics || {});
      setApplications(appsData || []);
    } catch (err) {
      console.error('Failed to load authority dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingReviewCount = stats?.pendingReview || applications.filter(
    (a) => a.status === 'PENDING_REVIEW' || a.status === 'UNDER_REVIEW'
  ).length;

  const approvedCount = stats?.approved || applications.filter(
    (a) => a.status === 'APPROVED' || a.status === 'PASS'
  ).length;

  const rejectedCount = stats?.rejected || applications.filter(
    (a) => a.status === 'REJECTED' || a.status === 'FAIL'
  ).length;

  const correctionCount = stats?.correctionRequired || applications.filter(
    (a) => a.status === 'CORRECTION_REQUIRED'
  ).length;

  const reviewedCount = approvedCount + rejectedCount + correctionCount;

  return (
    <div className="space-y-5">
      {/* Official Reviewer Banner */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#003366]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-lg bg-blue-50 text-[#003366] border border-blue-200">
            <Stamp className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Statutory Approving Authority & Reviewer Portal
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#003366] border border-blue-300 uppercase">
                Legal Metrology Directorate
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Authority: <strong>{currentUser?.name || 'Dr. Approving Authority'}</strong> • {currentUser?.organization || 'Directorate of Legal Metrology, GoI'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Statutory Queue"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Statutory Mandate</div>
            <span className="font-mono text-xs text-[#003366] font-bold bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
              Sec. 19, Legal Metrology Act, 2009
            </span>
          </div>
        </div>
      </div>

      {/* 5 Reviewer Metrics Cards with 4px Top Border Color Coding */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#003366]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Review</p>
          <p className="text-2xl font-black text-[#003366] mt-1">{pendingReviewCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Awaiting decision</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-slate-400">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Processed</p>
          <p className="text-2xl font-black text-slate-800 mt-1">{reviewedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Historical evaluations</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#138808]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Approved Models</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{approvedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Certificates granted</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#DC2626]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Rejected</p>
          <p className="text-2xl font-black text-rose-700 mt-1">{rejectedCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Non-compliant</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs border-t-4 border-t-[#FF9933]">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Corrections</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{correctionCount}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Clarification requested</p>
        </div>
      </div>

      {/* Statutory Review Queue Component */}
      <ReviewQueue
        applications={applications}
        loading={loading}
        onOpenReviewScreen={onOpenReviewScreen}
        onOpenReport={onOpenReport}
        onOpenDetailsModal={onOpenDetailsModal}
      />
    </div>
  );
}
