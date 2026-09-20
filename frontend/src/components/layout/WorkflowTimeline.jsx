import React from 'react';
import { 
  Building2, 
  FlaskConical, 
  Stamp, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Shield
} from 'lucide-react';

export default function WorkflowTimeline({ currentStatus = 'DRAFT' }) {
  const normStatus = (currentStatus || 'DRAFT').toUpperCase();

  const stages = [
    {
      id: 'creation',
      role: 'Applicant',
      title: 'Application Created',
      description: 'Model specs entered & saved',
      icon: Building2,
      activeStatuses: ['DRAFT'],
      completedStatuses: ['SUBMITTED', 'UNDER_EVALUATION', 'IN_PROGRESS', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CORRECTION_REQUIRED', 'PASS', 'FAIL'],
    },
    {
      id: 'submission',
      role: 'Applicant',
      title: 'Submitted',
      description: 'Dispatched to Officer queue',
      icon: Clock,
      activeStatuses: ['SUBMITTED'],
      completedStatuses: ['UNDER_EVALUATION', 'IN_PROGRESS', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PASS', 'FAIL'],
    },
    {
      id: 'evaluation',
      role: 'Legal Metrology Officer',
      title: 'Evaluation',
      description: '14 OIML tests & MPE calculation',
      icon: FlaskConical,
      activeStatuses: ['UNDER_EVALUATION', 'IN_PROGRESS'],
      completedStatuses: ['UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PASS', 'FAIL'],
    },
    {
      id: 'review',
      role: 'Approving Authority',
      title: 'Review',
      description: 'Compliance matrix determination',
      icon: Stamp,
      activeStatuses: ['UNDER_REVIEW'],
      completedStatuses: ['APPROVED', 'REJECTED', 'PASS', 'FAIL'],
    },
    {
      id: 'decision',
      role: 'Directorate',
      title: normStatus === 'REJECTED' || normStatus === 'FAIL' ? 'Rejected' : normStatus === 'CORRECTION_REQUIRED' ? 'Correction Required' : 'Approved',
      description: normStatus === 'REJECTED' || normStatus === 'FAIL' ? 'Rejection order recorded' : normStatus === 'CORRECTION_REQUIRED' ? 'Rectification requested' : 'Pattern Approval Certificate issued',
      icon: normStatus === 'REJECTED' || normStatus === 'FAIL' ? AlertTriangle : ShieldCheck,
      activeStatuses: ['APPROVED', 'REJECTED', 'CORRECTION_REQUIRED', 'PASS', 'FAIL'],
      completedStatuses: ['APPROVED', 'REJECTED', 'PASS', 'FAIL'],
    },
  ];

  const getStageState = (stage) => {
    if (stage.activeStatuses.includes(normStatus)) {
      return 'current';
    }
    if (stage.completedStatuses.includes(normStatus)) {
      return 'completed';
    }
    return 'upcoming';
  };

  return (
    <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9E0EA] pb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0B3A82]" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#0B3A82]">
            Statutory NAWI Model Approval Lifecycle (OIML R-76)
          </h3>
        </div>
        <div className="text-[11px] text-[#667085] font-medium">
          Legal Metrology (General) Rules, 2011 Workflow
        </div>
      </div>

      {/* Desktop Horizontal / Mobile Vertical Stepper */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        {stages.map((stage, idx) => {
          const state = getStageState(stage);
          const Icon = stage.icon;

          return (
            <div
              key={stage.id}
              className={`relative flex flex-col p-3 rounded-md border transition-all ${
                state === 'current'
                  ? 'bg-[#EAF2FF] border-[#0B3A82] ring-1 ring-[#0B3A82]'
                  : state === 'completed'
                  ? 'bg-[#F5F7FA] border-[#D9E0EA]'
                  : 'bg-white border-[#D9E0EA] opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                  Stage {idx + 1}
                </span>
                <span className={`p-1 rounded ${
                  state === 'completed' 
                    ? 'bg-[#EAFBF0] text-[#16803C] border border-[#A3E9B9]'
                    : state === 'current'
                    ? 'bg-[#0B3A82] text-white'
                    : 'bg-[#F5F7FA] text-[#667085]'
                }`}>
                  {state === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Icon className="w-3.5 h-3.5" />
                  )}
                </span>
              </div>

              <span className="text-[10px] font-bold text-[#0B3A82] mb-0.5 uppercase">
                {stage.role}
              </span>
              <h4 className="text-xs font-bold text-[#172033]">
                {stage.title}
              </h4>
              <p className="text-[10px] text-[#667085] mt-1 leading-tight">
                {stage.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
