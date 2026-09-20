import React from 'react';
import { 
  ClipboardList, 
  Clock, 
  PlayCircle, 
  CheckCircle2, 
  AlertTriangle, 
  FlaskConical, 
  Scale, 
  ShieldCheck,
  Building2
} from 'lucide-react';
import StatCard from '../common/StatCard';
import WorkflowTimeline from '../layout/WorkflowTimeline';
import EvaluationQueue from './EvaluationQueue';
import { useAuth } from '../../context/AuthContext';

export default function EvaluatorDashboard({
  applications = [],
  onStartEvaluation,
  onRequestCorrection,
  onSubmitForReview,
  onOpenReport,
  onOpenDetailsModal,
  onSelectTab,
}) {
  const { currentUser } = useAuth();

  // 5 Evaluator Metrics
  const assignedCount = applications.length;
  const pendingCount = applications.filter(
    (a) => a.status === 'SUBMITTED' || a.status === 'DRAFT'
  ).length;
  const inProgressCount = applications.filter(
    (a) => a.status === 'UNDER_EVALUATION' || a.status === 'IN_PROGRESS'
  ).length;
  const completedCount = applications.filter(
    (a) => a.status === 'UNDER_REVIEW' || a.status === 'APPROVED' || a.status === 'PASS'
  ).length;
  const correctionCount = applications.filter(
    (a) => a.status === 'CORRECTION_REQUIRED'
  ).length;

  return (
    <div className="space-y-5">
      {/* Official Officer Banner */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#0B3A82]">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
            <FlaskConical className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#172033] tracking-tight">
                Legal Metrology Officer / Evaluator Desk
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] uppercase">
                Technical Verification
              </span>
            </div>
            <p className="text-xs text-[#667085] mt-0.5">
              Officer: <strong>{currentUser.name}</strong> • {currentUser.organization}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[11px] text-[#667085]">Compliance Engine:</div>
          <span className="font-mono text-xs text-[#0B3A82] font-bold bg-[#EAF2FF] px-2.5 py-1 rounded border border-[#BED7FB]">
            Backend OIML R-76 MPE Engine
          </span>
        </div>
      </div>

      {/* 5 Evaluator Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <StatCard
          title="Assigned Applications"
          value={assignedCount}
          subtitle="All Assigned"
          icon={ClipboardList}
          variant="blue"
        />
        <StatCard
          title="Pending Evaluations"
          value={pendingCount}
          subtitle="Awaiting Inspection"
          icon={Clock}
          variant="purple"
        />
        <StatCard
          title="In Progress"
          value={inProgressCount}
          subtitle="Active Testing"
          icon={PlayCircle}
          variant="amber"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          subtitle="Submitted / Verified"
          icon={CheckCircle2}
          variant="green"
        />
        <StatCard
          title="Correction Req."
          value={correctionCount}
          subtitle="Action Pending"
          icon={AlertTriangle}
          variant="red"
        />
      </div>

      {/* Workflow Stage */}
      <WorkflowTimeline currentStatus="UNDER_EVALUATION" />

      {/* Evaluation Worklist */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#0B3A82]" />
            Active Evaluation Worklist
          </h3>
          <span className="text-xs text-[#667085]">
            Enter observation data; backend computes errors, MPE, and verdicts
          </span>
        </div>

        <EvaluationQueue
          applications={applications}
          onStartEvaluation={onStartEvaluation}
          onRequestCorrection={onRequestCorrection}
          onSubmitForReview={onSubmitForReview}
          onOpenReport={onOpenReport}
          onOpenDetailsModal={onOpenDetailsModal}
        />
      </div>
    </div>
  );
}
