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
  Eye,
  HandMetal,
  Inbox,
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useTranslation } from 'react-i18next';
import { fetchAiRecommendedTests } from '../../services/api';

export default function EvaluationQueue({
  applications = [],
  loading = false,
  onStartEvaluation,
  onRequestCorrection,
  onSubmitForReview,
  onOpenReport,
  onOpenDetailsModal,
  onClaimEvaluation,
  claimLoadingId,
  currentUserId,
  filterType = 'ALL',
}) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState(filterType);
  const [aiRecModalData, setAiRecModalData] = useState(null);
  const [isAiRecommending, setIsAiRecommending] = useState(false);

  const handleRecommendForApp = async (targetApp) => {
    setIsAiRecommending(true);
    const inst = targetApp?.instrument || targetApp || {};
    try {
      const data = await fetchAiRecommendedTests(inst, targetApp?.evaluationType || 'pattern_approval');
      setAiRecModalData({ app: targetApp, recommendations: data });
    } catch (err) {
      alert(err.message || 'Failed to generate AI recommendations');
    } finally {
      setIsAiRecommending(false);
    }
  };

  const filtered = applications.filter((app) => {
    const inst = app.instrument || app;
    const matchesSearch =
      (app.modelName || inst.modelName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.applicationId || app.id || app._id || app.applicationNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.manufacturerName || inst.manufacturerId?.name || '').toLowerCase().includes(searchQuery.toLowerCase());

    const isPending = app.status === 'SUBMITTED' || app.status === 'DRAFT' || app.status === 'Submitted' || app.status === 'Draft';
    const isInProgress = app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS' || app.status === 'Under Evaluation' || app.status === 'In Progress';
    const isCompleted = app.status === 'UNDER_REVIEW' || app.status === 'APPROVED' || app.status === 'PASS' || app.status === 'PENDING_REVIEW' || app.status === 'COMPLETED' || app.status === 'Completed' || app.status === 'Pending Review' || app.status === 'Under Review' || app.status === 'Approved';
    const isCorrection = app.status === 'CORRECTION_REQUIRED' || app.status === 'Correction Required';
    const isUnassigned = !app.assignedInspectorId || app.assignedOfficer === 'Unassigned';

    if (selectedFilter === 'UNASSIGNED') return matchesSearch && isUnassigned;
    if (selectedFilter === 'PENDING') return matchesSearch && isPending;
    if (selectedFilter === 'IN_PROGRESS') return matchesSearch && isInProgress;
    if (selectedFilter === 'COMPLETED') return matchesSearch && isCompleted;
    if (selectedFilter === 'CORRECTIONS') return matchesSearch && isCorrection;
    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#003366]" />
            List Of Assigned NAWI Tests &amp; Evaluation Queue
          </h2>
          <p className="text-xs text-slate-500">
            Assigned Non-Automatic Weighing Instruments awaiting OIML R-76 verification testing and validation ({applications.length} Total)
          </p>
        </div>
      </div>

      {/* Table Controls (Show entries + Search) & Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
          {/* Top Left: Show [ 10 ˅ ] entries */}
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">{t('show')}</span>
            <select
              value={10}
              onChange={() => {}}
              className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-600">{t('entries')}</span>
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
              ({t('Total')} {filtered.length} {t('assigned models')})
            </span>
          </div>

          {/* Top Right: Search: [ input box ] */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">{t('search')}:</span>
            <div className="relative">
              <input
                type="text"
                placeholder={t('search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] w-48 sm:w-64"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">{t('filter_queue')}:</span>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
            >
              <option value="ALL">{t('all_applications')} ({applications.length})</option>
              <option value="UNASSIGNED">{t('available_pool')}</option>
              <option value="PENDING">{t('pending_start')}</option>
              <option value="IN_PROGRESS">{t('in_progress')}</option>
              <option value="COMPLETED">{t('completed_submitted')}</option>
              <option value="CORRECTIONS">{t('correction_required')}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              const target = filtered[0] || applications[0] || { accuracyClass: 'III', maxCapacity: 15000, verificationScaleInterval: 5, isElectronic: true, isPortable: true };
              handleRecommendForApp(target);
            }}
            disabled={isAiRecommending}
            className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 border border-blue-300 text-[#003366] text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
          >
            {isAiRecommending ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#003366]" />
                <span>Analyzing Metrological Specs...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>AI Recommend Tests</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* AI Recommendation Modal */}
      {aiRecModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-2xl border border-slate-300 max-w-2xl w-full max-h-[85vh] flex flex-col font-sans">
            <div className="bg-[#003366] text-white px-5 py-3.5 rounded-t-lg flex items-center justify-between border-b border-blue-900">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="text-sm font-bold tracking-tight">
                    AI Test Suite Recommendation &amp; Applicability Analysis
                  </h3>
                  <p className="text-[11px] text-blue-100">
                    OIML R 76-1:2006 Clause-Grounded Metrological Analysis
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAiRecModalData(null)}
                className="p-1 text-blue-200 hover:text-white hover:bg-white/10 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="p-3.5 rounded bg-blue-50 border border-blue-200 text-[#003366]">
                <p className="font-bold text-xs mb-1">AI Recommendation Summary:</p>
                <p className="text-slate-700 leading-relaxed">
                  {aiRecModalData.recommendations?.summary || 'Recommended tests based on technical specifications.'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#003366]">
                  Applicable &amp; Waived Test Breakdown:
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden bg-white">
                  {aiRecModalData.recommendations?.recommendedTests?.map((t, idx) => (
                    <div key={idx} className="p-3 flex items-start justify-between gap-3 hover:bg-slate-50 transition-colors">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{t.name}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                              t.recommended
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            {t.recommended ? `MANDATORY (${t.priority})` : 'WAIVED'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-tight">
                          {t.aiRationale || t.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded p-2.5 text-[11px] text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{aiRecModalData.recommendations?.disclaimer}</span>
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 rounded-b-lg border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setAiRecModalData(null)}
                className="px-4 py-1.5 bg-[#003366] hover:bg-[#002244] text-white rounded font-bold text-xs cursor-pointer"
              >
                Close Recommendation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Queue Grid */}
      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-blue-50 text-[#003366] mb-3 animate-spin">
            <Scale className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-slate-800">Loading metrological evaluation queue...</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Fetching live test records from database</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-2 rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-600 text-xs shadow-xs space-y-2">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
              <p className="text-slate-500 text-[11px] max-w-md mx-auto">
                There are currently no verification applications matching your queue filter in the system.
              </p>
            </div>
          ) : (
            filtered.map((app) => {
            const inst = app.instrument || app;
            const appId = app.applicationNumber || app.applicationId || app.id || app._id;
            const rawId = app.id || app._id || app.applicationId;
            const testsCount = app.tests?.length || 0;
            const isTestingActive = app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS';
            const isCompleted = app.status === 'UNDER_REVIEW' || app.status === 'APPROVED' || app.status === 'PASS';
            const isUnassigned = !app.assignedInspectorId || app.assignedOfficer === 'Unassigned';
            const isClaiming = !!claimLoadingId && (claimLoadingId === rawId || claimLoadingId === appId);

            return (
              <div
                key={rawId || appId}
                className={`rounded-md border bg-white p-4 shadow-xs flex flex-col justify-between transition-all ${
                  isUnassigned ? 'border-amber-300 hover:border-amber-500 bg-amber-50/10' : 'border-[#D9E0EA] hover:border-[#0B3A82]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B3A82]">
                          {appId}
                        </span>
                        {isUnassigned && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            Available to Claim
                          </span>
                        )}
                      </div>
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
                        className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-[#172033] text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#0B3A82]" />
                        <span>{t('view_details')}</span>
                      </button>
                    )}

                    <button
                      onClick={() => onOpenReport(app)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-[#172033] text-xs font-semibold cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#667085]" />
                      <span>{t('view_report')}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isUnassigned && onClaimEvaluation ? (
                      <button
                        onClick={() => onClaimEvaluation(app)}
                        disabled={isClaiming}
                        className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        {isClaiming ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{isClaiming ? t('claiming') : t('claim_evaluation')}</span>
                      </button>
                    ) : (
                      <>
                        {app.status !== 'CORRECTION_REQUIRED' && !isCompleted && onRequestCorrection && (
                          <button
                            onClick={() => onRequestCorrection(app)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#FADBD8] bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#B3261E] text-xs font-bold transition-all cursor-pointer"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            <span>{t('correction_notices')}</span>
                          </button>
                        )}

                        <button
                          onClick={() => onStartEvaluation(app)}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold text-white transition-all shadow-xs cursor-pointer ${
                            isTestingActive
                              ? 'bg-[#B7791F] hover:bg-[#9C6719]'
                              : isCompleted
                              ? 'bg-[#0B3A82] hover:bg-[#082A5E]'
                              : 'bg-[#0B3A82] hover:bg-[#082A5E]'
                          }`}
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>{isTestingActive ? t('in_progress') : isCompleted ? t('completed_submitted') : t('launch_test_bench')}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    )}
    </div>
  );
}
