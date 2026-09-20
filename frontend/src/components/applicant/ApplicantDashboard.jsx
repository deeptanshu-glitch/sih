import React from 'react';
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
  ShieldCheck
} from 'lucide-react';
import StatCard from '../common/StatCard';
import WorkflowTimeline from '../layout/WorkflowTimeline';
import ApplicationTracker from './ApplicationTracker';
import { useAuth } from '../../context/AuthContext';

export default function ApplicantDashboard({
  applications = [],
  onOpenCreateModal,
  onOpenReport,
  onOpenCorrectionModal,
  onOpenDetailsModal,
  onSelectTab,
}) {
  const { currentUser } = useAuth();

  // 7 Metrics for Applicant Dashboard
  const totalApps = applications.length;
  const draftApps = applications.filter((a) => a.status === 'DRAFT').length;
  const submittedApps = applications.filter((a) => a.status === 'SUBMITTED').length;
  const underEvalApps = applications.filter(
    (a) => a.status === 'UNDER_EVALUATION' || a.status === 'IN_PROGRESS' || a.status === 'UNDER_REVIEW'
  ).length;
  const correctionApps = applications.filter((a) => a.status === 'CORRECTION_REQUIRED').length;
  const approvedApps = applications.filter((a) => a.status === 'APPROVED' || a.status === 'PASS').length;
  const rejectedApps = applications.filter((a) => a.status === 'REJECTED' || a.status === 'FAIL').length;

  return (
    <div className="space-y-5">
      {/* Top Government Welcome & Action Banner */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#0B3A82]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#172033] tracking-tight">
                Applicant & Manufacturer Portal
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] uppercase">
                Authorized Manufacturer
              </span>
            </div>
            <p className="text-xs text-[#667085] mt-0.5">
              {currentUser.organization} • LMD License: <strong className="text-[#0B3A82] font-mono">{currentUser.licenseNumber}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E] transition-all shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Application</span>
          </button>
        </div>
      </div>

      {/* 7 Summary Cards (Clean Blue/White with small accents) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <StatCard
          title="Total Applications"
          value={totalApps}
          subtitle="All Records"
          icon={FolderKanban}
          variant="blue"
        />
        <StatCard
          title="Draft"
          value={draftApps}
          subtitle="Unsubmitted"
          icon={FileText}
          variant="slate"
        />
        <StatCard
          title="Submitted"
          value={submittedApps}
          subtitle="In Queue"
          icon={Send}
          variant="purple"
        />
        <StatCard
          title="Under Evaluation"
          value={underEvalApps}
          subtitle="OIML Testing"
          icon={RotateCw}
          variant="amber"
        />
        <StatCard
          title="Correction Req."
          value={correctionApps}
          subtitle="Action Needed"
          icon={AlertTriangle}
          variant="red"
        />
        <StatCard
          title="Approved"
          value={approvedApps}
          subtitle="Certified"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          title="Rejected"
          value={rejectedApps}
          subtitle="Refused"
          icon={XCircle}
          variant="red"
        />
      </div>

      {/* Workflow Timeline Stepper */}
      <WorkflowTimeline
        currentStatus={
          correctionApps > 0
            ? 'CORRECTION_REQUIRED'
            : underEvalApps > 0
            ? 'UNDER_EVALUATION'
            : submittedApps > 0
            ? 'SUBMITTED'
            : approvedApps > 0
            ? 'APPROVED'
            : 'DRAFT'
        }
      />

      {/* Repository Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-[#0B3A82]" />
            Application & Instrument Repository
          </h3>
          <span className="text-xs text-[#667085]">
            Real-time status tracking & statutory certificates
          </span>
        </div>

        <ApplicationTracker
          applications={applications}
          onOpenReport={onOpenReport}
          onOpenCorrectionModal={onOpenCorrectionModal}
          onOpenDetailsModal={onOpenDetailsModal}
        />
      </div>
    </div>
  );
}
