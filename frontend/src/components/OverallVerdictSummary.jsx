import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileSpreadsheet,
  Award,
  ArrowRight,
  RefreshCw,
  Printer,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { fetchOverallVerdict } from '../services/api';
import { OIML_TESTS_METADATA } from '../constants/oimlTests';

export default function OverallVerdictSummary({
  evaluationSession,
  evaluation,
  testResults = {},
  applicability,
  onProceedToReport,
  onOpenReport,
  onCompleteEvaluation,
  onSelectTest,
}) {
  const [verdictData, setVerdictData] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeSession = evaluationSession || evaluation;
  const evaluationId =
    activeSession?.session?.id ||
    activeSession?.session?._id ||
    activeSession?.id ||
    activeSession?._id;

  const loadVerdict = async () => {
    if (!evaluationId || evaluationId.startsWith('eval-local-')) return;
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

  const applicableTests = applicability?.tests?.filter((t) => t.applicable) || [];
  const passedCount = Object.values(testResults).filter((r) => r?.verdict === 'PASS').length;
  const failedCount = Object.values(testResults).filter((r) => r?.verdict === 'FAIL').length;
  const missingCount = Math.max(0, applicableTests.length - Object.keys(testResults).length);

  const overall = verdictData?.overallVerdict || (failedCount > 0 ? 'FAIL' : missingCount === 0 && passedCount === applicableTests.length ? 'PASS' : 'INCOMPLETE');

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* 1. Overall Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#003366] text-xs font-semibold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Step 4: Overall Evaluation Verdict</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              NAWI OIML R-76 Evaluation Compliance Summary
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Instrument: <strong className="text-slate-800">{evaluationSession?.instrument?.modelName}</strong> • Class {evaluationSession?.instrument?.accuracyClass} • Context: {evaluationSession?.evaluationType?.replace(/_/g, ' ').toUpperCase()}
            </p>
          </div>

          <button
            type="button"
            onClick={loadVerdict}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-2 rounded-lg border border-slate-300 shadow-xs transition-colors font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#003366] ${loading ? 'animate-spin' : ''}`} />
            <span>Re-evaluate Status</span>
          </button>
        </div>

        {/* 2. Top Stats Counter Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
            <span className="text-xs text-slate-600 block font-medium">Total Applicable Tests</span>
            <span className="text-2xl font-mono font-bold text-slate-900 mt-1 block">
              {applicableTests.length}
            </span>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-center">
            <span className="text-xs text-emerald-800 block font-medium">Passed Tests</span>
            <span className="text-2xl font-mono font-bold text-emerald-700 mt-1 block">
              {passedCount}
            </span>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <span className="text-xs text-red-800 block font-medium">Failed Tests</span>
            <span className="text-2xl font-mono font-bold text-red-700 mt-1 block">
              {failedCount}
            </span>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
            <span className="text-xs text-amber-800 block font-medium">Pending / Incomplete</span>
            <span className="text-2xl font-mono font-bold text-amber-700 mt-1 block">
              {missingCount}
            </span>
          </div>
        </div>

        {/* 3. Overall Verdict Banner */}
        <div
          className={`border rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 ${
            overall === 'PASS'
              ? 'bg-emerald-50 border-emerald-300 shadow-xs'
              : overall === 'FAIL'
              ? 'bg-red-50 border-red-300 shadow-xs'
              : 'bg-amber-50 border-amber-300 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            {overall === 'PASS' ? (
              <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-400 flex items-center justify-center text-emerald-600 flex-shrink-0">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            ) : overall === 'FAIL' ? (
              <div className="w-14 h-14 rounded-full bg-red-100 border-2 border-red-400 flex items-center justify-center text-red-600 flex-shrink-0">
                <XCircle className="w-8 h-8" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-amber-600 flex-shrink-0">
                <AlertCircle className="w-8 h-8" />
              </div>
            )}

            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-700 block">
                Official Evaluation Overall Verdict
              </span>
              <div
                className={`text-3xl font-black tracking-tight ${
                  overall === 'PASS'
                    ? 'text-emerald-700'
                    : overall === 'FAIL'
                    ? 'text-red-700'
                    : 'text-amber-700'
                }`}
              >
                {overall}
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {overall === 'PASS'
                  ? 'All required OIML R 76-1 tests have been executed and satisfy permissible error limits.'
                  : overall === 'FAIL'
                  ? 'Instrument fails to meet legal metrology compliance tolerances.'
                  : `Evaluation is in-progress: ${missingCount} applicable test(s) have not yet been completed.`}
              </p>
            </div>
          </div>

          {/* Member 4 Report Hand-off Trigger Button */}
          <button
            type="button"
            onClick={onProceedToReport}
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-sm px-6 py-3.5 rounded-lg shadow transition-all duration-200 flex-shrink-0"
          >
            <span>Proceed to Generate Report</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. Complete Test-by-Test Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#003366]" />
          Standardized Test Evaluation Matrix
        </h3>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Test Procedure</th>
                <th className="p-3">OIML Reference</th>
                <th className="p-3 text-center">Applicability</th>
                <th className="p-3 text-center">Verdict</th>
                <th className="p-3">Calculation Summary</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {OIML_TESTS_METADATA.map((meta) => {
                const isApplicable = applicability?.tests?.find((t) => t.testType === meta.id)?.applicable ?? true;
                const result = testResults[meta.id];

                return (
                  <tr key={meta.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono text-slate-500">#{meta.number}</td>
                    <td className="p-3 font-medium text-slate-800">
                      {meta.name}
                    </td>
                    <td className="p-3 font-mono text-slate-600 text-[11px]">
                      {meta.clause}
                    </td>
                    <td className="p-3 text-center">
                      {isApplicable ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                          Applicable
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] text-slate-500 bg-slate-100 border border-slate-200">
                          Waived
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {!isApplicable ? (
                        <span className="text-slate-400 font-mono">-</span>
                      ) : result?.verdict === 'PASS' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                          PASS
                        </span>
                      ) : result?.verdict === 'FAIL' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-800 border border-red-300">
                          FAIL
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] text-slate-700 bg-slate-100 border border-slate-300">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-600 text-[11px] max-w-xs truncate">
                      {result?.explanation || (!isApplicable ? 'Test waived for this verification context' : 'Awaiting data recording')}
                    </td>
                    <td className="p-3 text-center">
                      {isApplicable && (
                        <button
                          type="button"
                          onClick={() => onSelectTest(meta.id)}
                          className="text-xs text-[#003366] hover:underline font-semibold"
                        >
                          {result ? 'Edit' : 'Enter Data'}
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
