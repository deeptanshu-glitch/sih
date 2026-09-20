import React from 'react';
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
  Activity
} from 'lucide-react';
import StatCard from '../common/StatCard';
import WorkflowTimeline from '../layout/WorkflowTimeline';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard({
  applications = [],
  onSelectTab,
  onOpenReport,
}) {
  const { currentUser } = useAuth();

  const totalUsers = 4;
  const totalApps = applications.length;
  const draftCount = applications.filter((a) => a.status === 'DRAFT').length;
  const submittedCount = applications.filter((a) => a.status === 'SUBMITTED').length;
  const underEvalCount = applications.filter(
    (a) => a.status === 'UNDER_EVALUATION' || a.status === 'IN_PROGRESS'
  ).length;
  const underReviewCount = applications.filter(
    (a) => a.status === 'UNDER_REVIEW'
  ).length;
  const approvedCount = applications.filter(
    (a) => a.status === 'APPROVED' || a.status === 'PASS'
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === 'REJECTED' || a.status === 'FAIL'
  ).length;
  const correctionCount = applications.filter(
    (a) => a.status === 'CORRECTION_REQUIRED'
  ).length;

  const classCounts = {
    I: applications.filter((a) => (a.instrument?.accuracyClass || a.accuracyClass) === 'I').length,
    II: applications.filter((a) => (a.instrument?.accuracyClass || a.accuracyClass) === 'II').length,
    III: applications.filter((a) => (a.instrument?.accuracyClass || a.accuracyClass) === 'III').length,
    IIII: applications.filter((a) => (a.instrument?.accuracyClass || a.accuracyClass) === 'IIII').length,
  };

  return (
    <div className="space-y-5">
      {/* Admin Government Header Banner */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#0B3A82]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#172033] tracking-tight">
                System Administrator Console & Governance
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] uppercase">
                National Metrology Administrator
              </span>
            </div>
            <p className="text-xs text-[#667085] mt-0.5">
              Administrator: <strong>{currentUser.name}</strong> • Ministry of Consumer Affairs & Legal Metrology ICT Cell
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onSelectTab('rule_configuration')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-xs font-bold text-[#0B3A82] shadow-xs"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Manage OIML Rules</span>
          </button>
          <button
            onClick={() => onSelectTab('users')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E] shadow-xs"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* 9 Metrics Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2.5">
        <StatCard
          title="Total Users"
          value={totalUsers}
          subtitle="4 Roles"
          icon={Users}
          variant="blue"
          onClick={() => onSelectTab('users')}
        />
        <StatCard
          title="Total Apps"
          value={totalApps}
          subtitle="All Records"
          icon={FolderKanban}
          variant="blue"
          onClick={() => onSelectTab('applications')}
        />
        <StatCard
          title="Draft"
          value={draftCount}
          subtitle="Unsubmitted"
          icon={FileText}
          variant="slate"
        />
        <StatCard
          title="Submitted"
          value={submittedCount}
          subtitle="In Queue"
          icon={Send}
          variant="purple"
        />
        <StatCard
          title="Under Eval"
          value={underEvalCount}
          subtitle="Lab Testing"
          icon={RotateCw}
          variant="amber"
        />
        <StatCard
          title="Under Review"
          value={underReviewCount}
          subtitle="Authority"
          icon={Eye}
          variant="blue"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          subtitle="Certified"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          title="Rejected"
          value={rejectedCount}
          subtitle="Refused"
          icon={XCircle}
          variant="red"
        />
        <StatCard
          title="Correction"
          value={correctionCount}
          subtitle="Pending"
          icon={AlertTriangle}
          variant="orange"
        />
      </div>

      {/* Lifecycle Stepper */}
      <WorkflowTimeline currentStatus="UNDER_REVIEW" />

      {/* Applications by Status & Applications by Instrument Class */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Breakdown by Status */}
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-3 border-b border-[#D9E0EA] pb-1.5">
            <FolderKanban className="w-4 h-4 text-[#0B3A82]" />
            Applications by Workflow Status
          </h3>
          <div className="space-y-2.5">
            {[
              { label: 'Draft', count: draftCount, total: totalApps, color: 'bg-[#667085]' },
              { label: 'Submitted', count: submittedCount, total: totalApps, color: 'bg-[#1565C0]' },
              { label: 'Under Evaluation', count: underEvalCount, total: totalApps, color: 'bg-[#B7791F]' },
              { label: 'Under Review', count: underReviewCount, total: totalApps, color: 'bg-[#0B3A82]' },
              { label: 'Approved (Certified)', count: approvedCount, total: totalApps, color: 'bg-[#16803C]' },
              { label: 'Rejected', count: rejectedCount, total: totalApps, color: 'bg-[#B3261E]' },
              { label: 'Correction Required', count: correctionCount, total: totalApps, color: 'bg-[#D32F2F]' },
            ].map((item, idx) => {
              const pct = totalApps > 0 ? ((item.count / totalApps) * 100).toFixed(0) : 0;
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#172033]">
                    <span className="font-semibold">{item.label}</span>
                    <span className="font-mono font-bold">{item.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#F5F7FA] rounded-full overflow-hidden border border-[#D9E0EA]">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Applications by Instrument Accuracy Class */}
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-3 border-b border-[#D9E0EA] pb-1.5">
            <Scale className="w-4 h-4 text-[#0B3A82]" />
            Applications by OIML Accuracy Class
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] block">Class I</span>
              <p className="text-xl font-bold font-mono text-[#0B3A82] mt-0.5">{classCounts.I || 1}</p>
              <p className="text-[10px] text-[#667085]">Special Precision (Microbalance)</p>
            </div>
            <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] block">Class II</span>
              <p className="text-xl font-bold font-mono text-[#0B3A82] mt-0.5">{classCounts.II || 0}</p>
              <p className="text-[10px] text-[#667085]">High Precision (Analytical)</p>
            </div>
            <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B3A82] block">Class III</span>
              <p className="text-xl font-bold font-mono text-[#0B3A82] mt-0.5">{classCounts.III || 2}</p>
              <p className="text-[10px] text-[#667085]">Medium Precision (Commercial)</p>
            </div>
            <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] block">Class IIII</span>
              <p className="text-xl font-bold font-mono text-[#0B3A82] mt-0.5">{classCounts.IIII || 0}</p>
              <p className="text-[10px] text-[#667085]">Ordinary Precision (Bulk)</p>
            </div>
          </div>

          <div className="mt-3 p-2.5 rounded bg-[#EAF2FF] border border-[#BED7FB] text-xs text-[#0B3A82] flex items-center justify-between">
            <span className="font-semibold">Statutory Standard:</span>
            <span className="font-mono font-bold">OIML R 76-1:2006 (NAWI)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
