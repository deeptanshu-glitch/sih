import React, { useState } from 'react';
import { 
  FolderKanban, 
  Search, 
  Filter, 
  Eye, 
  FileText, 
  Download, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Send,
  Building2,
  Scale,
  ArrowUpDown,
  SlidersHorizontal,
  RotateCcw,
  Calendar
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import WorkflowTimeline from '../layout/WorkflowTimeline';

export default function ApplicationTracker({
  applications = [],
  onSelectApplication,
  onOpenReport,
  onOpenCorrectionModal,
  onOpenDetailsModal,
  filterStatus = 'ALL',
  onFilterChange,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [appIdQuery, setAppIdQuery] = useState('');
  const [manufacturerQuery, setManufacturerQuery] = useState('');
  const [modelQuery, setModelQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(filterStatus);
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [activeAppDetail, setActiveAppDetail] = useState(null);

  const handleResetFilters = () => {
    setSearchQuery('');
    setAppIdQuery('');
    setManufacturerQuery('');
    setModelQuery('');
    setSelectedStatus('ALL');
    setSelectedClass('ALL');
    setDateFrom('');
    setDateTo('');
  };

  const hasActiveFilters = Boolean(
    searchQuery ||
    appIdQuery ||
    manufacturerQuery ||
    modelQuery ||
    selectedStatus !== 'ALL' ||
    selectedClass !== 'ALL' ||
    dateFrom ||
    dateTo
  );

  const filteredApps = applications.filter((app) => {
    const inst = app.instrument || app;
    const model = (app.modelName || inst.modelName || '').toLowerCase();
    const id = (app.applicationId || app.id || app._id || '').toLowerCase();
    const mfg = (app.manufacturerName || inst.manufacturerId?.name || '').toLowerCase();
    const lic = (app.licenseNumber || '').toLowerCase();

    // General search box query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!model.includes(q) && !id.includes(q) && !mfg.includes(q) && !lic.includes(q)) {
        return false;
      }
    }

    // Specific Application ID filter
    if (appIdQuery && !id.includes(appIdQuery.toLowerCase())) {
      return false;
    }

    // Specific Manufacturer filter
    if (manufacturerQuery && !mfg.includes(manufacturerQuery.toLowerCase())) {
      return false;
    }

    // Specific Model filter
    if (modelQuery && !model.includes(modelQuery.toLowerCase())) {
      return false;
    }

    // Status filter
    if (selectedStatus !== 'ALL') {
      if (selectedStatus === 'UNDER_EVALUATION') {
        if (app.status !== 'UNDER_EVALUATION' && app.status !== 'IN_PROGRESS') return false;
      } else if (selectedStatus === 'UNDER_REVIEW') {
        if (app.status !== 'UNDER_REVIEW' && app.status !== 'PENDING_REVIEW') return false;
      } else if (selectedStatus === 'APPROVED') {
        if (app.status !== 'APPROVED' && app.status !== 'PASS') return false;
      } else if (selectedStatus === 'REJECTED') {
        if (app.status !== 'REJECTED' && app.status !== 'FAIL') return false;
      } else if (app.status !== selectedStatus) {
        return false;
      }
    }

    // Accuracy Class filter
    if (selectedClass !== 'ALL') {
      const accClass = (inst.accuracyClass || '').toString().toUpperCase();
      if (accClass !== selectedClass.toUpperCase()) return false;
    }

    // Date Range filters
    const appDate = new Date(app.createdAt || Date.now());
    if (dateFrom) {
      const fromDate = new Date(dateFrom);
      fromDate.setHours(0, 0, 0, 0);
      if (appDate < fromDate) return false;
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      if (appDate > toDate) return false;
    }

    return true;
  });

  return (
    <div className="space-y-4">
      {/* Search & Advanced Filters Container */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs space-y-3">
        {/* Main Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
            <input
              type="text"
              placeholder="Quick search by Model, App ID, Manufacturer, or License..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-[#667085]">
              <Filter className="w-3.5 h-3.5 text-[#0B3A82]" />
              <span className="hidden sm:inline">Status:</span>
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded border border-[#D9E0EA] bg-[#F5F7FA] px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-medium"
            >
              <option value="ALL">All Statuses ({applications.length})</option>
              <option value="DRAFT">Draft</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="UNDER_EVALUATION">Under Evaluation</option>
              <option value="UNDER_REVIEW">Under Review / Pending</option>
              <option value="CORRECTION_REQUIRED">Correction Required</option>
              <option value="APPROVED">Approved / Passed</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="rounded border border-[#D9E0EA] bg-[#F5F7FA] px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-medium"
            >
              <option value="ALL">All Accuracy Classes</option>
              <option value="I">Class I (Special)</option>
              <option value="II">Class II (High)</option>
              <option value="III">Class III (Medium)</option>
              <option value="IIII">Class IIII (Ordinary)</option>
            </select>

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                showAdvanced || hasActiveFilters
                  ? 'bg-blue-50 text-[#0B3A82] border-blue-300'
                  : 'bg-[#F5F7FA] text-[#667085] border-[#D9E0EA] hover:text-[#172033]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showAdvanced ? 'Hide Filters' : 'Advanced Filters'}</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-[#0B3A82]" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Advanced Filters Panel */}
        {showAdvanced && (
          <div className="pt-3 border-t border-[#D9E0EA] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#F8FAFC] p-3 rounded border border-slate-200">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#0B3A82] mb-1">
                Application ID
              </label>
              <input
                type="text"
                placeholder="e.g. OIML-2026-..."
                value={appIdQuery}
                onChange={(e) => setAppIdQuery(e.target.value)}
                className="w-full rounded border border-[#D9E0EA] bg-white px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#0B3A82] mb-1">
                Manufacturer
              </label>
              <input
                type="text"
                placeholder="e.g. Essae, Wenslen..."
                value={manufacturerQuery}
                onChange={(e) => setManufacturerQuery(e.target.value)}
                className="w-full rounded border border-[#D9E0EA] bg-white px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#0B3A82] mb-1">
                Model Name / Code
              </label>
              <input
                type="text"
                placeholder="e.g. DS-215, IND-SCALE..."
                value={modelQuery}
                onChange={(e) => setModelQuery(e.target.value)}
                className="w-full rounded border border-[#D9E0EA] bg-white px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#0B3A82] mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#0B3A82]" />
                Filing Date Range
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-1/2 rounded border border-[#D9E0EA] bg-white px-1.5 py-1 text-[11px] text-[#172033] focus:border-[#0B3A82] focus:outline-hidden"
                  title="From Date"
                />
                <span className="text-slate-400 text-xs">-</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-1/2 rounded border border-[#D9E0EA] bg-white px-1.5 py-1 text-[11px] text-[#172033] focus:border-[#0B3A82] focus:outline-hidden"
                  title="To Date"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="col-span-full flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500">
                  Showing <span className="font-bold text-[#0B3A82]">{filteredApps.length}</span> of {applications.length} statutory records
                </span>
                <button
                  onClick={handleResetFilters}
                  className="flex items-center gap-1 text-[11px] font-bold text-red-700 hover:text-red-800 bg-white border border-red-200 px-2.5 py-1 rounded transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Official Government Data Table */}
      <div className="rounded-md border border-[#D9E0EA] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#172033]">
            <thead className="border-b border-[#D9E0EA] bg-[#082A5E] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3">Application ID</th>
                <th className="px-4 py-3">Instrument / Model</th>
                <th className="px-4 py-3">Manufacturer</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Capacity (Max / e)</th>
                <th className="px-4 py-3">Workflow Status</th>
                <th className="px-4 py-3">Filing Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E0EA] font-normal">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#667085]">
                    No application records match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => {
                  const inst = app.instrument || app;
                  const appId = app.applicationId || app.id || app._id;
                  const isApproved = app.status === 'APPROVED' || app.status === 'PASS';
                  const isCorrection = app.status === 'CORRECTION_REQUIRED';

                  return (
                    <tr key={appId} className="hover:bg-[#F5F7FA] transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-[#0B3A82]">{appId}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#172033]">{inst.modelName || 'Electronic Counter Scale'}</div>
                        <div className="text-[10px] text-[#667085]">{app.evaluationType || 'Pattern Approval'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[#172033]">{app.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</div>
                        <div className="text-[10px] font-mono text-[#667085]">{app.licenseNumber || 'IND/LM/2026/MFG-001'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-1.5 py-0.5 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] font-mono text-[10px] font-bold">
                          Class {inst.accuracyClass || 'III'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#172033]">
                        <span>Max {inst.maxCapacity ? (inst.maxCapacity >= 1000 ? `${inst.maxCapacity / 1000}kg` : `${inst.maxCapacity}g`) : '15kg'}</span>
                        <span className="text-[#667085] text-[10px] block">e = {inst.verificationScaleInterval || '5'}g</span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#667085] font-mono">
                        {new Date(app.createdAt || Date.now()).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        {isCorrection && (
                          <button
                            onClick={() => onOpenCorrectionModal(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDEDEC] hover:bg-[#FADBD8] border border-[#FADBD8] text-[#B3261E] text-[11px] font-bold transition-all"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            <span>Respond</span>
                          </button>
                        )}

                        <button
                          onClick={() => onOpenDetailsModal ? onOpenDetailsModal(app) : setActiveAppDetail(app)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#D9E0EA] bg-white hover:bg-[#F5F7FA] text-[#172033] text-[11px] font-medium transition-all"
                          title="View Technical Record Spec Sheet"
                        >
                          <Eye className="w-3 h-3 text-[#0B3A82]" />
                          <span>Specs</span>
                        </button>

                        <button
                          onClick={() => setActiveAppDetail(activeAppDetail?.id === app.id ? null : app)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#D9E0EA] bg-white hover:bg-[#F5F7FA] text-[#172033] text-[11px] font-medium transition-all"
                        >
                          <Clock className="w-3 h-3 text-[#667085]" />
                          <span>Track</span>
                        </button>

                        {(isApproved || app.tests?.length > 0) && (
                          <button
                            onClick={() => onOpenReport(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B3A82] hover:bg-[#082A5E] text-white text-[11px] font-bold transition-all shadow-xs"
                            title="View official OIML test results and certificate"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Report</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expanded Interactive Tracker Timeline */}
      {activeAppDetail && (
        <div className="space-y-2 mt-4 p-4 rounded bg-white border border-[#D9E0EA]">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[#0B3A82] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0B3A82]" />
              Filing Timeline: <span className="font-mono text-[#172033]">{activeAppDetail.applicationId || activeAppDetail.id}</span>
            </h4>
            <button
              onClick={() => setActiveAppDetail(null)}
              className="text-xs text-[#667085] hover:text-[#172033] font-medium"
            >
              Close Tracker
            </button>
          </div>
          <WorkflowTimeline currentStatus={activeAppDetail.status} />
        </div>
      )}
    </div>
  );
}
