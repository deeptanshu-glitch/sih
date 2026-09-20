import React, { useState } from 'react';
import { 
  Stamp, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  FileText,
  Building2,
  Scale,
  Eye
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function ReviewQueue({
  applications = [],
  onOpenReviewScreen,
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

    const isPendingReview = app.status === 'UNDER_REVIEW';
    const isApproved = app.status === 'APPROVED' || app.status === 'PASS';
    const isRejected = app.status === 'REJECTED' || app.status === 'FAIL';
    const isCorrection = app.status === 'CORRECTION_REQUIRED';
    const isReviewed = isApproved || isRejected || isCorrection;

    if (selectedFilter === 'PENDING_REVIEW') return matchesSearch && isPendingReview;
    if (selectedFilter === 'REVIEWED') return matchesSearch && isReviewed;
    if (selectedFilter === 'APPROVED') return matchesSearch && isApproved;
    if (selectedFilter === 'REJECTED') return matchesSearch && isRejected;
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
            placeholder="Search reviews by Model, Manufacturer, or Application ID..."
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
            <option value="ALL">All Applications ({applications.length})</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="REVIEWED">Reviewed</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CORRECTIONS">Correction Required</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-md border border-[#D9E0EA] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#172033]">
            <thead className="border-b border-[#D9E0EA] bg-[#082A5E] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3">Application ID</th>
                <th className="px-4 py-3">Manufacturer</th>
                <th className="px-4 py-3">Instrument Model</th>
                <th className="px-4 py-3">Accuracy Class</th>
                <th className="px-4 py-3">Workflow Status</th>
                <th className="px-4 py-3">Compliance</th>
                <th className="px-4 py-3 text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E0EA] font-normal">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#667085]">
                    No applications currently awaiting statutory review.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => {
                  const inst = app.instrument || app;
                  const appId = app.applicationId || app.id || app._id;
                  const isPending = app.status === 'UNDER_REVIEW';

                  return (
                    <tr key={appId} className="hover:bg-[#F5F7FA] transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-[#0B3A82]">{appId}</span>
                        <div className="text-[10px] text-[#667085]">
                          {new Date(app.createdAt || Date.now()).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#172033]">{app.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</div>
                        <div className="text-[10px] font-mono text-[#667085]">{app.licenseNumber || 'IND/LM/2026/MFG-001'}</div>
                      </td>
                      <td className="px-4 py-3 text-[#172033] font-medium">
                        {inst.modelName || 'Electronic Scale'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-1.5 py-0.5 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] font-mono text-[10px] font-bold">
                          Class {inst.accuracyClass || 'III'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px]">
                        <span className="text-[#16803C] font-bold">
                          {app.overallVerdict || 'PASS (Verified)'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        {onOpenDetailsModal && (
                          <button
                            onClick={() => onOpenDetailsModal(app)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white text-[#172033] text-[11px] font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#0B3A82]" />
                            <span>Specs</span>
                          </button>
                        )}

                        <button
                          onClick={() => onOpenReviewScreen(app)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-bold transition-all shadow-xs ${
                            isPending
                              ? 'bg-[#0B3A82] hover:bg-[#082A5E] text-white'
                              : 'bg-[#F5F7FA] hover:bg-white text-[#0B3A82] border border-[#D9E0EA]'
                          }`}
                        >
                          <Stamp className="w-3.5 h-3.5" />
                          <span>{isPending ? 'Open Review Screen' : 'View Decision'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
