import React, { useState } from 'react';
import { 
  Stamp, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  Building2, 
  Scale, 
  ArrowLeft, 
  ShieldCheck,
  User,
  AlertCircle
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { approveApplication, rejectApplication, requestCorrection } from '../../services/api';

export default function ReviewDecisionScreen({
  application,
  onBack,
  onOpenReport,
}) {
  const { currentUser } = useAuth();
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!application) return null;

  const inst = application.instrument || application.instrumentId || application;
  const appId = application.applicationId || application.id || application._id;
  const tests = application.tests || [];

  const totalTests = tests.length;
  const passedTests = tests.filter((t) => t.verdict === 'PASS').length;
  const failedTests = tests.filter((t) => t.verdict === 'FAIL').length;
  const isOverallPass = passedTests > 0 && failedTests === 0;

  const handleSubmitDecision = async (decisionType) => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!remarks.trim() && decisionType !== 'APPROVED') {
      setErrorMsg('Please enter statutory remarks justifying this decision.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (decisionType === 'APPROVED') {
        const approvedRemarks = remarks.trim() || `Statutory Model Approval granted under OIML R-76-1:2006. Signed by ${currentUser?.name || 'Approving Authority'}.`;
        await approveApplication(appId, approvedRemarks);
        setSuccessMsg('Model Approval Certificate granted and application status updated to APPROVED.');
      } else if (decisionType === 'REJECTED') {
        await rejectApplication(appId, remarks.trim());
        setSuccessMsg('Application has been officially REJECTED under Legal Metrology Act provisions.');
      } else if (decisionType === 'CORRECTION_REQUIRED') {
        await requestCorrection(appId, remarks.trim());
        setSuccessMsg('Correction notice successfully dispatched to manufacturer.');
      }

      setTimeout(() => {
        onBack();
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to record statutory decision in database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Statutory Review Queue</span>
        </button>

        <button
          onClick={() => onOpenReport(application)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#003366] text-xs font-bold text-white hover:bg-[#002244] shadow-xs cursor-pointer"
        >
          <FileText className="w-4 h-4 text-amber-300" />
          <span>Generate / View Official Report</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TOP HEADER: Application ID, Manufacturer, Model, Accuracy Class, Max Capacity, Evaluation Status */}
      <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-xs border-t-4 border-t-[#003366]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded bg-blue-50 text-[#003366] border border-blue-200">
              <Stamp className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-[#003366]">
                  Application ID: {appId}
                </span>
                <StatusBadge status={application.status} size="md" />
              </div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight mt-0.5">
                {inst.modelName || 'Electronic Non-Automatic Weighing Instrument'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span>Manufacturer: <strong className="text-slate-900">{application.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</strong></span>
                <span>•</span>
                <span>License: <strong className="font-mono text-[#003366]">{application.licenseNumber || 'IND/LM/2026/MFG-001'}</strong></span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Evaluation Status</p>
            <p className="text-sm font-bold text-emerald-700 font-mono">
              {application.overallVerdict || (isOverallPass ? 'COMPLIANT (PASS)' : 'VERIFIED')}
            </p>
          </div>
        </div>

        {/* Quick Specs Grid */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Accuracy Class</span>
            <span className="text-sm font-bold text-[#003366]">Class {inst.accuracyClass || 'III'}</span>
          </div>
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Maximum Capacity (Max)</span>
            <span className="text-sm font-bold text-slate-900 font-mono">
              {inst.maxCapacity ? (inst.maxCapacity >= 1000 ? `${inst.maxCapacity / 1000} kg` : `${inst.maxCapacity} g`) : '15 kg'}
            </span>
          </div>
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Verification Interval (e)</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{inst.verificationScaleInterval || 5} g</span>
          </div>
          <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Scale Interval (d)</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{inst.scaleInterval || 5} g</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Evaluation Results Table */}
      <div className="rounded-lg border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-[#003366]" />
            Metrological Verification Test Summary (OIML R 76-1:2006)
          </h3>
          <span className="text-xs font-mono font-bold text-slate-700">
            {passedTests} / {totalTests || 14} Tests Logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800 border-collapse">
            <thead className="bg-[#003366] text-white text-[11px] uppercase font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244]">Test Routine</th>
                <th className="px-4 py-3 border border-[#002244]">Testing Officer</th>
                <th className="px-4 py-3 border border-[#002244]">Timestamp</th>
                <th className="px-4 py-3 border border-[#002244]">MPE Boundary</th>
                <th className="px-4 py-3 border border-[#002244]">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No individual test logs submitted yet.
                  </td>
                </tr>
              ) : (
                tests.map((t, idx) => {
                  const isPass = t.verdict === 'PASS';
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-slate-900 capitalize">
                        {t.testType?.replace(/_/g, ' ') || 'Accuracy Test'}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {t.testedBy || application.assignedOfficer || 'Inspector'}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-500 text-[11px]">
                        {t.testedAt ? new Date(t.testedAt).toLocaleDateString('en-IN') : 'Completed'}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">
                        ±{t.mpeLimit || 5} g
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                            isPass
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border-rose-300'
                          }`}
                        >
                          {isPass ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{t.verdict || 'PASS'}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statutory Review Decision Panel */}
      <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm space-y-4 border-t-4 border-t-[#003366]">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
            <Stamp className="w-4 h-4 text-[#003366]" />
            Statutory Decision &amp; Statutory Endorsement
          </h3>
          <span className="text-xs text-[#003366] font-semibold">
            Approving Authority: {currentUser?.name || 'Authorized Officer'}
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Review Remarks / Pattern Approval Conditions *
          </label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter official statutory approval remarks or specific correction requirements under Section 19..."
            className="w-full rounded border border-slate-300 bg-slate-50/60 p-2.5 text-xs text-slate-900 focus:bg-white focus:border-[#003366] focus:outline-none"
          />
        </div>

        {/* Buttons: [Request Correction], [Reject Application], [Approve & Certify] */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            onClick={() => handleSubmitDecision('CORRECTION_REQUIRED')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Request Correction</span>
          </button>

          <button
            onClick={() => handleSubmitDecision('REJECTED')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 rounded border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            <XCircle className="w-4 h-4 text-rose-700" />
            <span>Reject Application</span>
          </button>

          <button
            onClick={() => handleSubmitDecision('APPROVED')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-6 py-2 rounded bg-[#138808] hover:bg-[#0f6c06] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>Approve &amp; Certify Model</span>
          </button>
        </div>
      </div>
    </div>
  );
}
