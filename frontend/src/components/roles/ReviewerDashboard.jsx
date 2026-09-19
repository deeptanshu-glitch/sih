import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  ShieldCheck,
  FileCheck,
  Building2,
  Scale,
  Eye,
  FileText,
  Clock,
  Filter,
  Search,
  X,
  Printer,
  Download,
} from 'lucide-react';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ReviewerDashboard({
  completedEvaluations,
  onApproveAndCertify,
  onRejectRetest,
  onOpenReportViewer,
}) {
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'reports' | 'approvals'
  const [selectedEval, setSelectedEval] = useState(completedEvaluations[0] || null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleApprove = (evalItem) => {
    if (window.confirm(`Confirm formal Pattern Approval & Digital Certification for "${evalItem.instrument?.modelName}"?`)) {
      onApproveAndCertify(evalItem.id || evalItem._id);
    }
  };

  const handleConfirmReject = () => {
    if (!rejectRemarks.trim()) {
      alert('Please specify the legal metrology non-compliance reason for re-testing.');
      return;
    }
    onRejectRetest(selectedEval.id || selectedEval._id, rejectRemarks);
    setShowRejectModal(false);
    setRejectRemarks('');
  };

  const filteredEvals = completedEvaluations.filter((item) => {
    const name = item.instrument?.modelName || '';
    const id = item.id || item._id || '';
    const matchesSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      id.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === 'approvals') {
      return matchesSearch && item.status === 'Approved';
    }
    if (activeTab === 'reports') {
      return matchesSearch && item.status !== 'Approved';
    }
    return matchesSearch; // queue
  });

  return (
    <div className="flex-1 flex flex-col md:flex-row">
      {/* 1. Reviewer Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-300 flex flex-col shadow-sm">
        <div className="p-3.5 bg-[#F8F9FA] border-b border-slate-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#003366]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#003366]">
              Legal Metrology Reviewer
            </span>
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 truncate font-medium">
            Dr. V. K. Sharma (Lead Officer)
          </div>
        </div>

        <nav className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center justify-between transition-colors ${
              activeTab === 'queue'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#003366]" />
              <span>Approval Queue</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-[2px] bg-amber-100 text-amber-800 border border-amber-300">
              {completedEvaluations.filter((e) => e.status !== 'Approved').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'reports'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <FileText className="w-4 h-4 text-[#003366]" />
            <span>Review Test Reports</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('approvals')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center justify-between transition-colors ${
              activeTab === 'approvals'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#003366]" />
              <span>Pattern Approvals</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-[2px] bg-green-100 text-[#15803D] border border-green-300">
              {completedEvaluations.filter((e) => e.status === 'Approved').length}
            </span>
          </button>
        </nav>

        {/* Authority Citation */}
        <div className="mt-auto p-3 m-2 bg-[#F8F9FA] border border-slate-300 rounded-[2px] text-[11px] text-slate-600 space-y-1">
          <div className="font-bold text-[#003366]">Statutory Authority</div>
          <div>Legal Metrology (General) Rules, 2011 Rule 24</div>
        </div>
      </aside>

      {/* 2. Reviewer Main Content */}
      <main className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
        {/* Banner */}
        <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-slate-100 text-[#003366] text-xs font-bold mb-1 border border-slate-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Reviewing Officer Evaluation & Certification Desk</span>
              </div>
              <h2 className="text-xl font-bold text-[#003366]">
                Non-Automatic Weighing Instruments (NAWI) Approvals & Sign-off
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Review deterministic OIML R-76 test evaluation datasets, maximum permissible error (MPE) calculations, and sign official certificates.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-500 font-semibold block">Queue Status:</span>
              <span className="text-sm font-bold text-[#003366]">
                {filteredEvals.length} Evaluation(s) Listed
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Search by Model or Evaluation ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>
        </div>

        {/* Evaluation Queue Table */}
        <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5 border-b border-slate-200 pb-2">
            <FileCheck className="w-4 h-4 text-[#003366]" />
            <span>Completed Test Evaluations Awaiting Review</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="gov-table">
              <thead>
                <tr>
                  <th className="w-28">Eval ID</th>
                  <th>Instrument Model</th>
                  <th>Manufacturer</th>
                  <th className="text-center">Class</th>
                  <th className="text-center">Tests Executed</th>
                  <th className="text-center">Testing Verdict</th>
                  <th className="text-center">Approval Status</th>
                  <th className="text-center w-48">Decision Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvals.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-6 text-slate-500 text-xs">
                      No evaluations found in current queue.
                    </td>
                  </tr>
                ) : (
                  filteredEvals.map((item) => {
                    const isSelected = (selectedEval?.id || selectedEval?._id) === (item.id || item._id);
                    return (
                      <tr
                        key={item.id || item._id}
                        className={isSelected ? 'bg-blue-50/50 font-medium' : ''}
                      >
                        <td className="font-mono font-bold text-[#003366] text-xs">
                          {item.id || item._id}
                        </td>
                        <td>
                          <div className="font-bold text-slate-900">{item.instrument?.modelName}</div>
                          <div className="text-[10px] text-slate-500">
                            Tested by: {item.operator || 'Testing Engineer'}
                          </div>
                        </td>
                        <td className="text-xs text-slate-700">
                          {item.instrument?.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}
                        </td>
                        <td className="text-center">
                          <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-[2px] border border-slate-300 text-[10px]">
                            Class {item.instrument?.accuracyClass}
                          </span>
                        </td>
                        <td className="text-center font-mono text-slate-900 font-semibold">
                          {item.executedCount || 14} / 14
                        </td>
                        <td className="text-center">
                          {item.verdict === 'PASS' ? (
                            <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-green-50 text-[#15803D] border border-green-300">
                              PASS
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-red-50 text-[#B91C1C] border border-red-300">
                              FAIL
                            </span>
                          )}
                        </td>
                        <td className="text-center">
                          {item.status === 'Approved' ? (
                            <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-green-100 text-[#15803D] border border-green-400">
                              CERTIFIED
                            </span>
                          ) : item.status === 'Rejected' ? (
                            <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-red-100 text-[#B91C1C] border border-red-400">
                              RETEST
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                              Under Review
                            </span>
                          )}
                        </td>
                        <td className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedEval(item)}
                              className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-semibold border border-slate-300 rounded-[2px]"
                              title="Inspect Test Evaluation"
                            >
                              Inspect
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenReportViewer(item)}
                              className="px-2 py-1 bg-[#003366] hover:bg-[#002244] text-white text-[11px] font-bold rounded-[2px]"
                              title="View Official Certificate"
                            >
                              Report
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Evaluation Summary & Decision Action Panel */}
        {selectedEval && (
          <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Active Inspection Dossier
                </span>
                <h3 className="text-base font-bold text-[#003366]">
                  {selectedEval.instrument?.modelName} (Class {selectedEval.instrument?.accuracyClass})
                </h3>
              </div>

              {/* Action Buttons: Required "Approve & Certify" (Dark Green) and "Reject / Send for Retest" (Dark Red) */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleApprove(selectedEval)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold rounded-[2px] shadow-sm transition-colors cursor-pointer"
                  title="Grant formal legal metrology certificate"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Certify</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRejectModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold rounded-[2px] shadow-sm transition-colors cursor-pointer"
                  title="Reject and send back to laboratory for retesting"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject / Send for Retest</span>
                </button>
              </div>
            </div>

            {/* Metrological Limits Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8F9FA] p-3.5 rounded-[2px] border border-slate-300 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Max Capacity (Max)</span>
                <strong className="text-slate-900">{selectedEval.instrument?.maxCapacity} g</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Scale Interval (e)</span>
                <strong className="text-[#003366]">{selectedEval.instrument?.verificationScaleInterval} g</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Testing Officer</span>
                <strong className="text-slate-900">{selectedEval.operator || 'Testing Engineer'}</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">Test Verdict Result</span>
                <strong className={selectedEval.verdict === 'PASS' ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                  {selectedEval.verdict || 'PASS'}
                </strong>
              </div>
            </div>

            {/* Officer Notice */}
            <div className="bg-amber-50 border border-amber-300 rounded-[2px] p-3 text-xs text-amber-900 space-y-1">
              <strong className="block font-bold">Reviewer Verification Note:</strong>
              <p>
                All 14 statutory tests have been evaluated against OIML R 76-1:2006 limits. Clicking <strong>Approve & Certify</strong> will seal the evaluation record and issue the official Type Approval Certificate.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Reject / Send for Retest Modal */}
      {showRejectModal && selectedEval && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-[2px] max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-[#B91C1C]" />
                <h3 className="font-bold text-[#B91C1C] text-sm">
                  Send for Retest / Reject Evaluation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-700">
                You are rejecting the evaluation for <strong>{selectedEval.instrument?.modelName}</strong>. Specify the non-compliance reason or retest instructions:
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Officer Rejection Remarks / Non-Compliance Clause *
                </label>
                <textarea
                  rows="3"
                  required
                  value={rejectRemarks}
                  onChange={(e) => setRejectRemarks(e.target.value)}
                  placeholder="e.g. Repeatability spread exceeds 1.0 MPE at 0.5 Max load. Retest under controlled chamber conditions."
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-2 text-slate-900 focus:outline-none focus:border-[#B91C1C]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-3 py-1.5 rounded-[2px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-1.5 rounded-[2px] bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Confirm Retest Order</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
