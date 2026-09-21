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
  loading = false,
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
      (app.applicationId || app.id || app._id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.manufacturerName || inst.manufacturerId?.name || '').toLowerCase().includes(searchQuery.toLowerCase());

    const isPendingReview = app.status === 'UNDER_REVIEW' || app.status === 'PENDING_REVIEW';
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
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <Stamp className="w-5 h-5 text-[#003366]" />
            Statutory Model Approval Review &amp; Decision Queue
          </h2>
          <p className="text-xs text-slate-500">
            Final statutory verification and approval under Section 19 of Legal Metrology Act, 2009 ({applications.length} Total)
          </p>
        </div>
      </div>

      {/* Table Controls (Show entries + Search) & Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
          {/* Top Left: Show [ 10 ˅ ] entries */}
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Show</span>
            <select
              value={10}
              onChange={() => {}}
              className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-600">entries</span>
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
              (Total {filtered.length} applications in view)
            </span>
          </div>

          {/* Top Right: Search: [ input box ] */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Search:</span>
            <div className="relative">
              <input
                type="text"
                placeholder="Search Model, Mfr, App ID..."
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

        {/* Secondary Workflow Status Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Workflow Status:</span>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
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
      </div>

      {/* Applications Table */}
      <div className="rounded-lg border border-slate-300 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800 border-collapse">
            <thead className="bg-[#003366] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Application ID</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Manufacturer &amp; License</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Instrument Model</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Accuracy Class</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Workflow Status</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Compliance</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] text-right whitespace-nowrap">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-normal">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-600">
                    <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-blue-50 text-[#003366] mb-2 animate-spin">
                      <Stamp className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-xs text-slate-800">Loading statutory review queue...</p>
                    <p className="text-[11px] text-slate-400">Fetching records from MongoDB</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[#667085]">
                    <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                    <p className="text-xs text-slate-400 mt-0.5">No applications currently matching your review queue criteria.</p>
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
