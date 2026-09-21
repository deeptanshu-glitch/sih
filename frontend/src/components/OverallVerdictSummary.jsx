import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  ArrowRight,
  RefreshCw,
<<<<<<< Updated upstream
=======
  Printer,
>>>>>>> Stashed changes
  ShieldCheck,
} from 'lucide-react';
import { fetchOverallVerdict } from '../services/api';
import { OIML_TESTS_METADATA } from '../constants/oimlTests';

export default function OverallVerdictSummary({
  evaluation,
  evaluationSession,
  testResults,
  applicability,
  onProceedToReport,
  onOpenReport,
  onCompleteEvaluation,
  onSelectTest,
}) {
  const [verdictData, setVerdictData] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeEval = evaluationSession || evaluation;
  const evaluationId = activeEval?.session?.id || activeEval?.session?._id || activeEval?.id || activeEval?._id;

  const loadVerdict = async () => {
    if (!evaluationId || String(evaluationId).startsWith('eval-local-')) return;
    setLoading(true);
    try {
      const resultsArray = Object.entries(testResults || {}).map(([testType, res]) => ({
        testType,
        ...res,
      }));
      const data = await fetchOverallVerdict(evaluationId, resultsArray);
      setVerdictData(data);
    } catch (err) {
      console.error('Verdict loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVerdict();
  }, [evaluationId, testResults]);

  const applicableTests = applicability?.tests?.filter((t) => t.applicable) || OIML_TESTS_METADATA;
  const passedCount = Object.values(testResults || {}).filter((r) => r?.verdict === 'PASS').length;
  const failedCount = Object.values(testResults || {}).filter((r) => r?.verdict === 'FAIL').length;
  const missingCount = Math.max(0, applicableTests.length - Object.keys(testResults || {}).length);

  const overall = verdictData?.overallVerdict || (failedCount > 0 ? 'FAIL' : missingCount === 0 && passedCount === applicableTests.length ? 'PASS' : 'INCOMPLETE');

  const inst = activeEval?.instrumentId || activeEval?.instrument || {};

  const handleReportClick = () => {
    if (onOpenReport) onOpenReport();
    if (onProceedToReport) onProceedToReport();
  };

  return (
<<<<<<< Updated upstream
    <div className="max-w-5xl mx-auto space-y-5 pb-8">
      {/* 1. Header Card */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-slate-100 border border-slate-300 text-[#003366] text-xs font-bold mb-1.5">
              <Award className="w-3.5 h-3.5 text-[#003366]" />
              <span>Step 4: Overall Evaluation Compliance Summary</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#003366] tracking-tight">
              NAWI OIML R-76 Test Verification Summary
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Model: <strong className="text-slate-900">{evaluationSession?.instrument?.modelName}</strong> • Accuracy Class: <strong className="text-slate-900">Class {evaluationSession?.instrument?.accuracyClass}</strong> • Verification Context: <strong className="text-slate-900">{evaluationSession?.evaluationType?.replace(/_/g, ' ').toUpperCase()}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={loadVerdict}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-evaluate Status</span>
          </button>
        </div>

        {/* 2. Top Stats Counter Cards (Flat white cards with 1px gray borders and accessible colors) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Total Applicable Tests</span>
            <span className="text-2xl font-bold text-[#003366] mt-1 block">
=======
    <div className="space-y-4">
      {/* 1. Overall Header Card */}
      <div className="bg-white border border-[#D1D5DB] rounded-lg p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] bg-blue-50 border border-blue-200 text-[#003366] text-xs font-bold mb-1">
              <Award className="w-3.5 h-3.5 text-[#003366]" />
              <span>Overall Evaluation Verdict Summary</span>
            </div>
            <h2 className="text-xl font-bold text-[#003366] tracking-tight">
              NAWI OIML R-76 Statutory Compliance Summary
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Instrument: <strong className="text-slate-900">{inst.modelName || 'Electronic Scale'}</strong> • Accuracy Class <strong className="text-[#003366]">{inst.accuracyClass || 'III'}</strong> • Application No: <span className="font-mono font-semibold text-slate-800">{activeEval?.applicationNumber || 'APP-2026'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadVerdict}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-2 rounded-[3px] border border-slate-300 font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
            {onCompleteEvaluation && (
              <button
                type="button"
                onClick={() => onCompleteEvaluation('Compliance verified by testing inspector.')}
                className="inline-flex items-center gap-1.5 text-xs text-white bg-[#1E4620] hover:bg-[#163518] px-3.5 py-2 rounded-[3px] border border-[#163518] font-bold shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Forward to Reviewer</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Top Stats Counter Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-3.5 text-center shadow-xs">
            <span className="text-[11px] text-slate-500 block font-semibold uppercase">Total Applicable Tests</span>
            <span className="text-2xl font-mono font-bold text-slate-900 mt-0.5 block">
>>>>>>> Stashed changes
              {applicableTests.length}
            </span>
          </div>

<<<<<<< Updated upstream
          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Passed Tests</span>
            <span className="text-2xl font-bold text-[#15803D] mt-1 block">
=======
          <div className="bg-emerald-50/70 border border-emerald-300 rounded-[3px] p-3.5 text-center shadow-xs">
            <span className="text-[11px] text-emerald-800 block font-semibold uppercase">Passed Tests</span>
            <span className="text-2xl font-mono font-bold text-emerald-700 mt-0.5 block">
>>>>>>> Stashed changes
              {passedCount}
            </span>
          </div>

<<<<<<< Updated upstream
          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Failed Tests</span>
            <span className="text-2xl font-bold text-[#B91C1C] mt-1 block">
=======
          <div className="bg-rose-50/70 border border-rose-300 rounded-[3px] p-3.5 text-center shadow-xs">
            <span className="text-[11px] text-rose-800 block font-semibold uppercase">Failed Tests</span>
            <span className="text-2xl font-mono font-bold text-rose-700 mt-0.5 block">
>>>>>>> Stashed changes
              {failedCount}
            </span>
          </div>

<<<<<<< Updated upstream
          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Pending / Incomplete</span>
            <span className="text-2xl font-bold text-[#C2410C] mt-1 block">
=======
          <div className="bg-amber-50/70 border border-amber-300 rounded-[3px] p-3.5 text-center shadow-xs">
            <span className="text-[11px] text-amber-800 block font-semibold uppercase">Pending / Incomplete</span>
            <span className="text-2xl font-mono font-bold text-amber-700 mt-0.5 block">
>>>>>>> Stashed changes
              {missingCount}
            </span>
          </div>
        </div>

        {/* 3. Overall Verdict Banner (Standard Government Alert Box) */}
        <div
<<<<<<< Updated upstream
          className={`border rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
            overall === 'PASS'
              ? 'bg-[#F0FDF4] border-[#16A34A]'
              : overall === 'FAIL'
              ? 'bg-[#FEF2F2] border-[#DC2626]'
              : 'bg-[#FFFBEB] border-[#D97706]'
=======
          className={`border rounded-[3px] p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs ${
            overall === 'PASS'
              ? 'bg-emerald-50 border-emerald-300'
              : overall === 'FAIL'
              ? 'bg-rose-50 border-rose-300'
              : 'bg-amber-50 border-amber-300'
>>>>>>> Stashed changes
          }`}
        >
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            {overall === 'PASS' ? (
<<<<<<< Updated upstream
              <div className="w-11 h-11 rounded-full bg-green-100 border border-[#16A34A] flex items-center justify-center text-[#15803D] flex-shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            ) : overall === 'FAIL' ? (
              <div className="w-11 h-11 rounded-full bg-red-100 border border-[#DC2626] flex items-center justify-center text-[#B91C1C] flex-shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-full bg-amber-100 border border-[#D97706] flex items-center justify-center text-[#C2410C] flex-shrink-0">
                <AlertCircle className="w-6 h-6" />
=======
              <div className="w-12 h-12 rounded-[3px] bg-[#1E4620] flex items-center justify-center text-white flex-shrink-0 shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>
            ) : overall === 'FAIL' ? (
              <div className="w-12 h-12 rounded-[3px] bg-rose-700 flex items-center justify-center text-white flex-shrink-0 shadow-xs">
                <XCircle className="w-7 h-7" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-[3px] bg-amber-600 flex items-center justify-center text-white flex-shrink-0 shadow-xs">
                <AlertCircle className="w-7 h-7" />
>>>>>>> Stashed changes
              </div>
            )}

            <div>
<<<<<<< Updated upstream
              <span className="text-xs uppercase font-bold tracking-wider text-slate-700 block">
                Official Legal Metrology Evaluation Verdict
              </span>
              <div
                className={`text-2xl font-extrabold tracking-tight ${
                  overall === 'PASS'
                    ? 'text-[#15803D]'
                    : overall === 'FAIL'
                    ? 'text-[#B91C1C]'
                    : 'text-[#C2410C]'
=======
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-600 block">
                Official Evaluation Overall Verdict
              </span>
              <div
                className={`text-2xl font-black tracking-tight ${
                  overall === 'PASS'
                    ? 'text-emerald-900'
                    : overall === 'FAIL'
                    ? 'text-rose-900'
                    : 'text-amber-900'
>>>>>>> Stashed changes
                }`}
              >
                {overall}
              </div>
              <p className="text-xs text-slate-700 mt-0.5">
                {overall === 'PASS'
                  ? 'All applicable OIML R 76-1 tests have been evaluated and satisfy legal metrology maximum permissible error (MPE) limits.'
                  : overall === 'FAIL'
<<<<<<< Updated upstream
                  ? 'The instrument has failed one or more mandatory metrological test requirements.'
                  : `Evaluation in progress: ${missingCount} applicable test(s) require data recording.`}
=======
                  ? 'Instrument fails to meet statutory legal metrology compliance tolerances.'
                  : `Evaluation is in-progress: ${missingCount} applicable test(s) have not yet been recorded.`}
>>>>>>> Stashed changes
              </p>
            </div>
          </div>

<<<<<<< Updated upstream
          {/* Proceed to Generate Report Button (Flat, sharp rectangular button, max 2px border radius, no gradients) */}
          <button
            type="button"
            onClick={onProceedToReport}
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs px-5 py-2.5 rounded-[2px] shadow-sm transition-colors flex-shrink-0 cursor-pointer"
=======
          <button
            type="button"
            onClick={handleReportClick}
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs px-5 py-3 rounded-[3px] shadow-xs border border-[#002244] transition-all flex-shrink-0 cursor-pointer"
>>>>>>> Stashed changes
          >
            <span>Proceed to Official Certificate</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

<<<<<<< Updated upstream
      {/* 4. Complete Test-by-Test Matrix Table (Classic, data-dense HTML-style table with full cell borders) */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2 border-b border-slate-200 pb-2">
          <ShieldCheck className="w-4 h-4 text-[#003366]" />
          <span>Standardized Test Evaluation Matrix</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-12 text-center">#</th>
                <th>Test Procedure</th>
                <th>OIML Reference</th>
                <th className="text-center">Applicability</th>
                <th className="text-center">Verdict</th>
                <th>Calculation Summary</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
=======
      {/* 4. Complete Test-by-Test Matrix Table */}
      <div className="bg-white border border-[#D1D5DB] rounded-lg p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-[#003366] uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#003366]" />
          Standardized Test Evaluation Matrix
        </h3>

        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-slate-800 uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300 w-12 text-center">#</th>
                <th className="p-2.5 border-r border-slate-300">Test Procedure</th>
                <th className="p-2.5 border-r border-slate-300">OIML Reference</th>
                <th className="p-2.5 border-r border-slate-300 text-center">Applicability</th>
                <th className="p-2.5 border-r border-slate-300 text-center">Verdict</th>
                <th className="p-2.5 border-r border-slate-300">Calculation Summary</th>
                <th className="p-2.5 text-center w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
>>>>>>> Stashed changes
              {OIML_TESTS_METADATA.map((meta) => {
                const isApplicable = applicability?.tests?.find((t) => t.testType === meta.id)?.applicable ?? true;
                const result = testResults?.[meta.id];

                return (
<<<<<<< Updated upstream
                  <tr key={meta.id}>
                    <td className="text-center font-mono text-slate-600 font-bold">#{meta.number}</td>
                    <td className="font-semibold text-slate-900">
                      {meta.name}
                    </td>
                    <td className="font-mono text-slate-600 text-xs">
                      {meta.clause}
                    </td>
                    <td className="text-center">
                      {isApplicable ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-blue-50 text-[#003366] border border-blue-300">
=======
                  <tr key={meta.id} className="hover:bg-slate-50">
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-600 text-center font-bold">#{meta.number}</td>
                    <td className="p-2.5 border-r border-slate-300 font-semibold text-slate-800">
                      {meta.name}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-600 text-[11px]">
                      {meta.clause}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-center">
                      {isApplicable ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-semibold bg-blue-50 text-[#003366] border border-blue-200">
>>>>>>> Stashed changes
                          Applicable
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] text-slate-500 bg-slate-100 border border-slate-200">
                          Waived
                        </span>
                      )}
                    </td>
<<<<<<< Updated upstream
                    <td className="text-center">
                      {!isApplicable ? (
                        <span className="text-slate-400 font-mono">-</span>
                      ) : result?.verdict === 'PASS' ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-green-50 text-[#15803D] border border-green-300">
                          PASS
                        </span>
                      ) : result?.verdict === 'FAIL' ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-red-50 text-[#B91C1C] border border-red-300">
                          FAIL
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] text-slate-600 bg-slate-100 border border-slate-300 font-medium">
=======
                    <td className="p-2.5 border-r border-slate-300 text-center">
                      {!isApplicable ? (
                        <span className="text-slate-400 font-mono">-</span>
                      ) : result?.verdict === 'PASS' ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          PASS
                        </span>
                      ) : result?.verdict === 'FAIL' ? (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          FAIL
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] text-slate-600 bg-slate-100 border border-slate-300">
>>>>>>> Stashed changes
                          Pending
                        </span>
                      )}
                    </td>
<<<<<<< Updated upstream
                    <td className="text-slate-700 text-xs max-w-xs truncate">
                      {result?.explanation || (!isApplicable ? 'Waived for this verification context' : 'Awaiting test entry')}
                    </td>
                    <td className="text-center">
                      {isApplicable && (
                        <button
                          type="button"
                          onClick={() => onSelectTest(meta.id)}
                          className="text-xs text-[#003366] hover:underline font-bold"
=======
                    <td className="p-2.5 border-r border-slate-300 text-slate-700 text-[11px] max-w-xs truncate">
                      {result?.explanation || (!isApplicable ? 'Test waived for this verification context' : 'Awaiting data recording')}
                    </td>
                    <td className="p-2.5 text-center">
                      {isApplicable && onSelectTest && (
                        <button
                          type="button"
                          onClick={() => onSelectTest(meta.id)}
                          className="text-xs text-[#003366] hover:underline font-bold cursor-pointer"
>>>>>>> Stashed changes
                        >
                          {result ? 'Edit Data' : 'Enter Data'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
