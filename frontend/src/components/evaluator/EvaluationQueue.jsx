import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  Filter, 
  PlayCircle, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Scale, 
  Building2, 
  Send,
  FileText,
  Eye
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function EvaluationQueue({
  applications = [],
  onStartEvaluation,
  onRequestCorrection,
  onSubmitForReview,
  onOpenReport,
  onOpenDetailsModal,
  filterType = 'ALL',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(filterType);

  const filtered = applications.filter((app) => {
    const inst = app.instrument || app;
    const matchesSearch =
      (app.modelName || inst.modelName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.applicationId || app.id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.manufacturerName || inst.manufacturerId?.name || '').toLowerCase().includes(searchQuery.toLowerCase());

    const isPending = app.status === 'SUBMITTED' || app.status === 'DRAFT';
    const isInProgress = app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS';
    const isCompleted = app.status === 'UNDER_REVIEW' || app.status === 'APPROVED' || app.status === 'PASS';
    const isCorrection = app.status === 'CORRECTION_REQUIRED';

    if (selectedFilter === 'PENDING') return matchesSearch && isPending;
    if (selectedFilter === 'IN_PROGRESS') return matchesSearch && isInProgress;
    if (selectedFilter === 'COMPLETED') return matchesSearch && isCompleted;
    if (selectedFilter === 'CORRECTIONS') return matchesSearch && isCorrection;
    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
          <input
            type="text"
            placeholder="Search worklist by Model, Manufacturer, or Application ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-[#0B3A82]" />
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="rounded border border-[#D9E0EA] bg-[#F5F7FA] px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-medium"
          >
            <option value="ALL">All Assigned ({applications.length})</option>
            <option value="PENDING">Pending Start</option>
            <option value="IN_PROGRESS">In Progress / Active</option>
            <option value="COMPLETED">Completed / Submitted</option>
            <option value="CORRECTIONS">Correction Required</option>
          </select>
        </div>
      </div>

      {/* Queue Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 rounded-md border border-[#D9E0EA] bg-white p-8 text-center text-[#667085] text-xs">
            No evaluation records found in this queue.
          </div>
        ) : (
          filtered.map((app) => {
            const inst = app.instrument || app;
            const appId = app.applicationId || app.id || app._id;
            const testsCount = app.tests?.length || 0;
            const isTestingActive = app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS';
            const isCompleted = app.status === 'UNDER_REVIEW' || app.status === 'APPROVED' || app.status === 'PASS';

            return (
              <div
                key={appId}
                className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs flex flex-col justify-between hover:border-[#0B3A82] transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#0B3A82]">
                        {appId}
                      </span>
                      <h4 className="text-sm font-bold text-[#172033] mt-0.5">
                        {inst.modelName || 'Electronic Scale'}
                      </h4>
                      <p className="text-xs text-[#667085]">
                        {app.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}
                      </p>
                    </div>
                    <StatusBadge status={app.status} size="sm" />
                  </div>

                  {/* Metrological Specs Table */}
                  <div className="grid grid-cols-3 gap-2 my-2.5 rounded border border-[#D9E0EA] bg-[#F5F7FA] p-2 text-center text-xs">
                    <div>
                      <span className="text-[10px] uppercase text-[#667085] font-bold block">Class</span>
                      <span className="font-bold text-[#0B3A82]">Class {inst.accuracyClass || 'III'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-[#667085] font-bold block">Capacity</span>
                      <span className="font-bold font-mono text-[#172033]">
                        {inst.maxCapacity ? (inst.maxCapacity >= 1000 ? `${inst.maxCapacity / 1000}kg` : `${inst.maxCapacity}g`) : '15kg'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-[#667085] font-bold block">Interval e</span>
                      <span className="font-bold font-mono text-[#172033]">{inst.verificationScaleInterval || '5'}g</span>
                    </div>
                  </div>

                  {/* Test progress indicator */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-[11px] text-[#667085] mb-1">
                      <span>OIML R-76 Tests Verified:</span>
                      <span className="font-mono font-bold text-[#0B3A82]">{testsCount} / 14 Completed</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#D9E0EA] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0B3A82] rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (testsCount / 14) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#D9E0EA] pt-3">
                  <div className="flex items-center gap-1.5">
                    {onOpenDetailsModal && (
                      <button
                        onClick={() => onOpenDetailsModal(app)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-[#172033] text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#0B3A82]" />
                        <span>Specs</span>
                      </button>
                    )}

                    {(isCompleted || testsCount > 0) && (
                      <button
                        onClick={() => onOpenReport(app)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-[#172033] text-xs font-semibold"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#667085]" />
                        <span>Report</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {app.status !== 'CORRECTION_REQUIRED' && !isCompleted && (
                      <button
                        onClick={() => onRequestCorrection(app)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#FADBD8] bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#B3261E] text-xs font-bold transition-all"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>Req. Correction</span>
                      </button>
                    )}

                    <button
                      onClick={() => onStartEvaluation(app)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold text-white transition-all shadow-xs ${
                        isTestingActive
                          ? 'bg-[#B7791F] hover:bg-[#9C6719]'
                          : isCompleted
                          ? 'bg-[#0B3A82] hover:bg-[#082A5E]'
                          : 'bg-[#0B3A82] hover:bg-[#082A5E]'
                      }`}
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>{isTestingActive ? 'Resume Tests' : isCompleted ? 'Inspect Tests' : 'Start OIML Tests'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
