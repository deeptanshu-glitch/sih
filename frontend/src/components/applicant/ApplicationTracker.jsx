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
  ArrowUpDown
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
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(filterStatus);
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [activeAppDetail, setActiveAppDetail] = useState(null);

  // Sync selectedStatus with filterStatus prop changes
  React.useEffect(() => {
    setSelectedStatus(filterStatus);
  }, [filterStatus]);

  const filteredApps = applications.filter((app) => {
    const inst = app.instrument || app;
    const matchesSearch =
      (app.modelName || inst.modelName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.applicationId || app.id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.manufacturerName || inst.manufacturerId?.name || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      selectedStatus === 'ALL' ||
      (selectedStatus === 'SUBMITTED' && app.status === 'SUBMITTED') ||
      (selectedStatus === 'DRAFT' && app.status === 'DRAFT') ||
      (selectedStatus === 'UNDER_EVALUATION' && (app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS')) ||
      (selectedStatus === 'UNDER_REVIEW' && app.status === 'UNDER_REVIEW') ||
      (selectedStatus === 'CORRECTION_REQUIRED' && app.status === 'CORRECTION_REQUIRED') ||
      (selectedStatus === 'APPROVED' && (app.status === 'APPROVED' || app.status === 'PASS')) ||
      (selectedStatus === 'REJECTED' && (app.status === 'REJECTED' || app.status === 'FAIL'));

    const matchesClass =
      selectedClass === 'ALL' ||
      (inst.accuracyClass === selectedClass);

    return matchesSearch && matchesStatus && matchesClass;
  });

  return (
    <div className="space-y-4">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
          <input
            type="text"
            placeholder="Search by Model Name, Application ID, or License..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#667085]">
            <Filter className="w-3.5 h-3.5 text-[#0B3A82]" />
            <span>Status:</span>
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
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="CORRECTION_REQUIRED">Correction Required</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="rounded border border-[#D9E0EA] bg-[#F5F7FA] px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-medium"
          >
            <option value="ALL">All Classes</option>
            <option value="I">Class I (Special)</option>
            <option value="II">Class II (High)</option>
            <option value="III">Class III (Medium)</option>
            <option value="IIII">Class IIII (Ordinary)</option>
          </select>
        </div>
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

                        {isApproved && (
                          <button
                            onClick={() => onOpenReport(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#16803C] hover:bg-[#116630] text-white text-[11px] font-bold transition-all shadow-xs"
                            title="Download official OIML Certificate of Conformity"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Certificate</span>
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
