import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { fetchOverallVerdict } from '../services/api';
import { OIML_TESTS_METADATA } from '../constants/oimlTests';

export default function OverallVerdictSummary({
  evaluationSession,
  testResults,
  applicability,
  onProceedToReport,
  onSelectTest,
}) {
  const [verdictData, setVerdictData] = useState(null);
  const [loading, setLoading] = useState(false);

  const evaluationId = evaluationSession?.session?.id || evaluationSession?.session?._id;

  const loadVerdict = async () => {
    if (!evaluationId) return;
    setLoading(true);
    try {
      const resultsArray = Object.entries(testResults).map(([testType, res]) => ({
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

  const applicableTests = applicability?.tests?.filter((t) => t.applicable) || [];
  const passedCount = Object.values(testResults).filter((r) => r?.verdict === 'PASS').length;
  const failedCount = Object.values(testResults).filter((r) => r?.verdict === 'FAIL').length;
  const missingCount = Math.max(0, applicableTests.length - Object.keys(testResults).length);

  const overall = verdictData?.overallVerdict || (failedCount > 0 ? 'FAIL' : missingCount === 0 && passedCount === applicableTests.length ? 'PASS' : 'INCOMPLETE');

  return (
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
              {applicableTests.length}
            </span>
          </div>

          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Passed Tests</span>
            <span className="text-2xl font-bold text-[#15803D] mt-1 block">
              {passedCount}
            </span>
          </div>

          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Failed Tests</span>
            <span className="text-2xl font-bold text-[#B91C1C] mt-1 block">
              {failedCount}
            </span>
          </div>

          <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
            <span className="text-xs text-slate-600 block font-semibold">Pending / Incomplete</span>
            <span className="text-2xl font-bold text-[#C2410C] mt-1 block">
              {missingCount}
            </span>
          </div>
        </div>

        {/* 3. Overall Verdict Banner (Standard Government Alert Box) */}
        <div
          className={`border rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 ${
            overall === 'PASS'
              ? 'bg-[#F0FDF4] border-[#16A34A]'
              : overall === 'FAIL'
              ? 'bg-[#FEF2F2] border-[#DC2626]'
              : 'bg-[#FFFBEB] border-[#D97706]'
          }`}
        >
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            {overall === 'PASS' ? (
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
              </div>
            )}

            <div>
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
                }`}
              >
                {overall}
              </div>
              <p className="text-xs text-slate-700 mt-0.5">
                {overall === 'PASS'
                  ? 'All applicable OIML R 76-1 tests have been evaluated and satisfy legal metrology maximum permissible error (MPE) limits.'
                  : overall === 'FAIL'
                  ? 'The instrument has failed one or more mandatory metrological test requirements.'
                  : `Evaluation in progress: ${missingCount} applicable test(s) require data recording.`}
              </p>
            </div>
          </div>

          {/* Proceed to Generate Report Button (Flat, sharp rectangular button, max 2px border radius, no gradients) */}
          <button
            type="button"
            onClick={onProceedToReport}
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs px-5 py-2.5 rounded-[2px] shadow-sm transition-colors flex-shrink-0 cursor-pointer"
          >
            <span>Proceed to Generate Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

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
              {OIML_TESTS_METADATA.map((meta) => {
                const isApplicable = applicability?.tests?.find((t) => t.testType === meta.id)?.applicable ?? true;
                const result = testResults[meta.id];

                return (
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
                          Applicable
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-[2px] text-[10px] text-slate-500 bg-slate-100 border border-slate-200">
                          Waived
                        </span>
                      )}
                    </td>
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
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="text-slate-700 text-xs max-w-xs truncate">
                      {result?.explanation || (!isApplicable ? 'Waived for this verification context' : 'Awaiting test entry')}
                    </td>
                    <td className="text-center">
                      {isApplicable && (
                        <button
                          type="button"
                          onClick={() => onSelectTest(meta.id)}
                          className="text-xs text-[#003366] hover:underline font-bold"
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
