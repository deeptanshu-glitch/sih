import React from 'react';
import { 
  Stamp, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileCheck, 
  Building2, 
  Scale, 
  ShieldCheck
} from 'lucide-react';
import StatCard from '../common/StatCard';
import WorkflowTimeline from '../layout/WorkflowTimeline';
import ReviewQueue from './ReviewQueue';
import { useAuth } from '../../context/AuthContext';

export default function ReviewerDashboard({
  applications = [],
  onOpenReviewScreen,
  onOpenReport,
  onOpenDetailsModal,
  onSelectTab,
}) {
  const { currentUser } = useAuth();

  // 5 Metrics for Reviewer
  const pendingReviewCount = applications.filter(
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

  const reviewedCount = approvedCount + rejectedCount + correctionCount;

  return (
    <div className="space-y-5">
      {/* Official Reviewer Banner */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#0B3A82]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
            <Stamp className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#172033] tracking-tight">
                Reviewer & Approving Authority Portal
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] uppercase">
                Statutory Authority
              </span>
            </div>
            <p className="text-xs text-[#667085] mt-0.5">
              Authority: <strong>{currentUser.name}</strong> • {currentUser.organization}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[11px] text-[#667085]">Statutory Mandate:</div>
          <span className="font-mono text-xs text-[#0B3A82] font-bold bg-[#EAF2FF] px-2.5 py-1 rounded border border-[#BED7FB]">
            Section 19, Legal Metrology Act, 2009
          </span>
        </div>
      </div>

      {/* 5 Reviewer Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <StatCard
          title="Pending Review"
          value={pendingReviewCount}
          subtitle="Waiting for Decision"
          icon={Clock}
          variant="blue"
        />
        <StatCard
          title="Reviewed"
          value={reviewedCount}
          subtitle="Total Processed"
          icon={FileCheck}
          variant="slate"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          subtitle="Certificates Issued"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          title="Rejected"
          value={rejectedCount}
          subtitle="Refused Approval"
          icon={XCircle}
          variant="red"
        />
        <StatCard
          title="Correction Req."
          value={correctionCount}
          subtitle="Action Pending"
          icon={AlertTriangle}
          variant="orange"
        />
      </div>

      {/* Workflow Stage */}
      <WorkflowTimeline currentStatus="UNDER_REVIEW" />

      {/* Review Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-2">
            <Stamp className="w-4 h-4 text-[#0B3A82]" />
            Applications Awaiting Statutory Review Determination
          </h3>
          <span className="text-xs text-[#667085]">
            Inspect test compliance matrix and record statutory approval/rejection
          </span>
        </div>

        <ReviewQueue
          applications={applications}
          onOpenReviewScreen={onOpenReviewScreen}
          onOpenReport={onOpenReport}
          onOpenDetailsModal={onOpenDetailsModal}
        />
      </div>
    </div>
  );
}
