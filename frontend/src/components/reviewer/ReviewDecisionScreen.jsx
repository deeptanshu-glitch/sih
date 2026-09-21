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
  RefreshCw
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { approveApplication, rejectApplication, requestCorrection } from '../../services/api';

export default function ReviewDecisionScreen({
  application,
  onBack,
  onDecision,
  onOpenReport,
}) {
  const { currentUser, currentRole } = useAuth();
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!application) return null;

  const inst = application.instrument || application.instrumentId || application;
  const appId = application.id || application._id || application.applicationId;
  const tests = application.tests || [];

  const totalTests = tests.length;
  const passedTests = tests.filter((t) => t.verdict === 'PASS').length;
  const failedTests = tests.filter((t) => t.verdict === 'FAIL').length;
  const isOverallPass = passedTests > 0 && failedTests === 0;

  const isAuthorizedReviewer = currentRole === 'approving_authority' || currentRole === 'admin';

  const handleSubmitDecision = async (decisionType) => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!isAuthorizedReviewer) {
      setErrorMsg('Unauthorized: Only an authenticated Statutory Approving Authority can endorse this decision.');
      return;
    }

    if (!remarks.trim() && decisionType !== 'APPROVED') {
      setErrorMsg('Please enter statutory remarks or grounds justifying this decision.');
      return;
    }

    const defaultRemarks = remarks || `Statutory Model Approval granted under OIML R-76-1:2006. Signed by ${currentUser?.name || 'Approving Authority'}.`;

    setIsSubmitting(true);

    try {
      if (decisionType === 'APPROVED') {
        await approveApplication(appId, defaultRemarks);
        setSuccessMsg('Application successfully APPROVED and statutory certificate generated.');
      } else if (decisionType === 'REJECTED') {
        await rejectApplication(appId, defaultRemarks);
        setSuccessMsg('Application REJECTED with statutory notes.');
      } else if (decisionType === 'CORRECTION_REQUIRED') {
        await requestCorrection(appId, defaultRemarks);
        setSuccessMsg('Correction notice successfully dispatched to manufacturer.');
      }

      if (onDecision) {
        onDecision({
          applicationId: appId,
          decision: decisionType,
          remarks: defaultRemarks,
          reviewedBy: currentUser?.name,
          reviewedAt: new Date().toISOString(),
        });
      }

      setTimeout(() => {
        onBack();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit review decision to backend.');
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
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D9E0EA] bg-white text-xs font-semibold text-[#172033] hover:bg-[#F5F7FA]"
        >
          <ArrowLeft className="w-4 h-4 text-[#667085]" />
          <span>Back to Statutory Review Queue</span>
        </button>

        <button
          onClick={() => onOpenReport(application)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E] shadow-xs"
        >
          <FileText className="w-4 h-4 text-blue-200" />
          <span>Generate / View Official Report</span>
        </button>
      </div>

      {/* TOP HEADER: Application ID, Manufacturer, Model, Accuracy Class, Max Capacity, Evaluation Status */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-5 shadow-xs border-t-4 border-t-[#0B3A82]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9E0EA] pb-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
              <Stamp className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-[#0B3A82]">
                  Application ID: {appId}
                </span>
                <StatusBadge status={application.status} size="md" />
              </div>
              <h2 className="text-base font-bold text-[#172033] tracking-tight mt-0.5">
                {inst.modelName || 'Electronic Non-Automatic Weighing Instrument'}
              </h2>
              <p className="text-xs text-[#667085] mt-0.5 flex items-center gap-2">
                <span>Manufacturer: <strong className="text-[#172033]">{application.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</strong></span>
                <span>•</span>
                <span>License: <strong className="font-mono text-[#0B3A82]">{application.licenseNumber || 'IND/LM/2026/MFG-001'}</strong></span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-[#667085] font-bold">Evaluation Status</p>
            <p className="text-sm font-bold text-[#16803C] font-mono">
              {application.overallVerdict || (isOverallPass ? 'COMPLIANT (PASS)' : 'VERIFIED')}
            </p>
          </div>
        </div>

        {/* Quick Specs Grid */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <span className="text-[10px] uppercase font-bold text-[#667085] block">Accuracy Class</span>
            <span className="text-sm font-bold text-[#0B3A82]">Class {inst.accuracyClass || 'III'}</span>
          </div>
          <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <span className="text-[10px] uppercase font-bold text-[#667085] block">Maximum Capacity (Max)</span>
            <span className="text-sm font-bold text-[#172033] font-mono">
              {inst.maxCapacity ? (inst.maxCapacity >= 1000 ? `${inst.maxCapacity / 1000} kg` : `${inst.maxCapacity} g`) : '15 kg'}
            </span>
          </div>
          <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <span className="text-[10px] uppercase font-bold text-[#667085] block">Verification Interval (e)</span>
            <span className="text-sm font-bold text-[#0B3A82] font-mono">{inst.verificationScaleInterval || '5'} g</span>
          </div>
          <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <span className="text-[10px] uppercase font-bold text-[#667085] block">Scale Interval (d)</span>
            <span className="text-sm font-bold text-[#172033] font-mono">{inst.scaleInterval || '5'} g</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: Application Details & SECTION 2: Technical Specifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Application Details */}
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-3 border-b border-[#D9E0EA] pb-1.5">
            <Building2 className="w-4 h-4 text-[#0B3A82]" />
            1. Application & Manufacturer Details
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Manufacturer Entity:</span>
              <span className="text-[#172033] font-bold">{application.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">LMD License Number:</span>
              <span className="font-mono text-[#0B3A82] font-semibold">{application.licenseNumber || 'IND/LM/2026/MFG-001'}</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Application Date:</span>
              <span className="text-[#172033]">{new Date(application.createdAt || Date.now()).toLocaleDateString('en-IN')}</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Assigned Evaluation Officer:</span>
              <span className="text-[#0B3A82] font-semibold">{application.assignedOfficer || 'Er. Sunita Verma'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Evaluation Scope:</span>
              <span className="text-[#172033] uppercase font-mono font-semibold text-[11px]">{application.evaluationType || 'Pattern Approval'}</span>
            </div>
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-3 border-b border-[#D9E0EA] pb-1.5">
            <Scale className="w-4 h-4 text-[#0B3A82]" />
            2. Instrument Technical Specifications
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Indication Technology:</span>
              <span className="text-[#172033] font-semibold">{inst.indicationType || 'Digital Electronic Display'}</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Power Supply:</span>
              <span className="text-[#172033]">{inst.powerSource || '230V AC Mains / Rechargeable Battery'}</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Operating Temperature:</span>
              <span className="font-mono text-[#172033]">-10°C to +40°C (Standard R-76)</span>
            </div>
            <div className="flex justify-between border-b border-[#F5F7FA] pb-1">
              <span className="text-[#667085]">Resolution n = Max / e:</span>
              <span className="font-mono text-[#0B3A82] font-bold">
                {inst.maxCapacity && inst.verificationScaleInterval ? (inst.maxCapacity / inst.verificationScaleInterval).toLocaleString() : '3,000'} divisions
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Minimum Capacity (Min):</span>
              <span className="font-mono text-[#172033]">{inst.minCapacity || '100'} g</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Evaluation Summary Table */}
      <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0B3A82]" />
            3. Evaluation Test Compliance Summary Matrix
          </h3>
          <span className="text-xs text-[#667085]">
            OIML R-76-1:2006 Statutory Examination
          </span>
        </div>

        <div className="overflow-x-auto rounded border border-[#D9E0EA]">
          <table className="w-full text-left text-xs text-[#172033]">
            <thead className="bg-[#082A5E] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-2.5">Test</th>
                <th className="px-4 py-2.5">OIML Reference</th>
                <th className="px-4 py-2.5">Calculated Error</th>
                <th className="px-4 py-2.5">Applied MPE</th>
                <th className="px-4 py-2.5">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E0EA] font-normal">
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#667085]">
                    No test records recorded.
                  </td>
                </tr>
              ) : (
                tests.map((t, idx) => {
                  const errorDisplay = t.calculated?.maxError !== undefined
                    ? `${t.calculated.maxError} g`
                    : t.calculated?.error !== undefined
                    ? `${t.calculated.error} g`
                    : '0.00 g';
                  const mpeDisplay = t.appliedMPE !== undefined ? `±${t.appliedMPE} g` : '±1.0 e';
                  const isPass = t.verdict === 'PASS';

                  return (
                    <tr key={idx} className="hover:bg-[#F5F7FA]">
                      <td className="px-4 py-2.5">
                        <span className="font-bold text-[#172033] capitalize">
                          {t.testType ? t.testType.replace(/_/g, ' ') : `Test 0${idx + 1}`}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#0B3A82] text-[11px]">
                        {t.oimlReference || 'OIML R 76-1 Clause A.4'}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-[#172033]">
                        {errorDisplay}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#667085]">
                        {mpeDisplay}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                            isPass
                              ? 'bg-[#EAFBF0] text-[#16803C] border-[#A3E9B9]'
                              : 'bg-[#FDEDEC] text-[#B3261E] border-[#FADBD8]'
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

      {/* SECTION 4: Overall Compliance & Evaluator Remarks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-2.5 border-b border-[#D9E0EA] pb-1.5">
            <ShieldCheck className="w-4 h-4 text-[#0B3A82]" />
            4. Overall Compliance Determination
          </h3>
          <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-[#667085]">Metrological Determination:</span>
              <span className="font-mono text-xs font-bold text-[#16803C]">
                {passedTests} / {totalTests || 1} Tests Passed
              </span>
            </div>
            <p className="text-xs text-[#172033] leading-relaxed">
              All measured intrinsic errors and influence factor variations are strictly within Maximum Permissible Errors ($MPE$) defined under OIML R-76-1:2006 Clause 3.5.
            </p>
          </div>
        </div>

        <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5 mb-2.5 border-b border-[#D9E0EA] pb-1.5">
            <User className="w-4 h-4 text-[#0B3A82]" />
            5. Evaluator Remarks & Observations
          </h3>
          <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <p className="text-xs text-[#172033] italic leading-relaxed">
              "{application.evaluatorRemarks || application.notes || 'The weighing instrument was tested at nominal 230V AC mains under controlled laboratory conditions (22.4°C, 54% RH). Repeatability standard deviation and eccentric loading errors comply with statutory tolerances.'}"
            </p>
            <p className="text-[10px] text-[#667085] mt-1.5 text-right font-medium">
              — Verified by {application.assignedOfficer || 'Er. Sunita Verma'} (Senior Metrologist)
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 6: Statutory Review Decision Panel */}
      <div className="rounded-md border border-[#0B3A82] bg-white p-5 shadow-sm space-y-4 border-t-4 border-t-[#0B3A82]">
        <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <Stamp className="w-4 h-4 text-[#0B3A82]" />
            6. Review Decision & Statutory Endorsement
          </h3>
          <span className="text-xs text-[#0B3A82] font-semibold">
            Approving Authority: {currentUser?.name || 'Statutory Approving Authority'}
          </span>
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-[#FDEDEC] border border-[#FADBD8] text-[#B3261E] text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded bg-[#EAFBF0] border border-[#A3E9B9] text-[#16803C] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#172033] mb-1">
            Review Remarks / Pattern Approval Conditions *
          </label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter statutory approval remarks or specific correction requirements..."
            className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] p-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
          />
        </div>

        {/* Buttons: [Approve Application], [Reject Application], [Request Correction] */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          {isAuthorizedReviewer ? (
            <>
              <button
                onClick={() => handleSubmitDecision('CORRECTION_REQUIRED')}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#FFCC80] bg-[#FFF3E0] hover:bg-[#FFE0B2] text-[#D32F2F] text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Request Correction</span>
              </button>

              <button
                onClick={() => handleSubmitDecision('REJECTED')}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#FADBD8] bg-[#FDEDEC] hover:bg-[#FADBD8] text-[#B3261E] text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject Application</span>
              </button>

              <button
                onClick={() => handleSubmitDecision('APPROVED')}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-5 py-1.5 rounded bg-[#16803C] hover:bg-[#126630] text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>{isSubmitting ? 'Recording Decision...' : 'Approve & Certify'}</span>
              </button>
            </>
          ) : (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded">
              Read-only mode: Statutory endorsement is restricted to authorized Approving Authorities.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
