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
  testResults,
  applicability,
  onSubmitForReview,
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
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* 1. Overall Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 text-xs font-semibold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Step 4: Overall Evaluation Verdict</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              NAWI OIML R-76 Evaluation Compliance Summary
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Instrument: <strong className="text-slate-200">{evaluationSession?.instrument?.modelName}</strong> • Class {evaluationSession?.instrument?.accuracyClass} • Context: {evaluationSession?.evaluationType?.replace(/_/g, ' ').toUpperCase()}
            </p>
          </div>

          <button
            type="button"
            onClick={loadVerdict}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-evaluate Status</span>
          </button>
        </div>

        {/* 2. Top Stats Counter Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-center">
            <span className="text-xs text-slate-400 block font-medium">Total Applicable Tests</span>
            <span className="text-2xl font-mono font-bold text-white mt-1 block">
              {applicableTests.length}
            </span>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-xl p-4 text-center">
            <span className="text-xs text-emerald-300/80 block font-medium">Passed Tests</span>
            <span className="text-2xl font-mono font-bold text-emerald-400 mt-1 block">
              {passedCount}
            </span>
          </div>

          <div className="bg-rose-950/30 border border-rose-800/50 rounded-xl p-4 text-center">
            <span className="text-xs text-rose-300/80 block font-medium">Failed Tests</span>
            <span className="text-2xl font-mono font-bold text-rose-400 mt-1 block">
              {failedCount}
            </span>
          </div>

          <div className="bg-amber-950/30 border border-amber-800/50 rounded-xl p-4 text-center">
            <span className="text-xs text-amber-300/80 block font-medium">Pending / Incomplete</span>
            <span className="text-2xl font-mono font-bold text-amber-400 mt-1 block">
              {missingCount}
            </span>
          </div>
        </div>

        {/* 3. Overall Verdict Banner */}
        <div
          className={`border rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 ${
            overall === 'PASS'
              ? 'bg-emerald-950/40 border-emerald-600 shadow-xl shadow-emerald-950/50'
              : overall === 'FAIL'
              ? 'bg-rose-950/40 border-rose-600 shadow-xl shadow-rose-950/50'
              : 'bg-amber-950/40 border-amber-600 shadow-xl shadow-amber-950/50'
          }`}
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            {overall === 'PASS' ? (
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            ) : overall === 'FAIL' ? (
              <div className="w-14 h-14 rounded-full bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center text-rose-400 flex-shrink-0">
                <XCircle className="w-8 h-8" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 flex-shrink-0">
                <AlertCircle className="w-8 h-8" />
              </div>
            )}

            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-300 block">
                Official Evaluation Overall Verdict
              </span>
              <div
                className={`text-3xl font-black tracking-tight ${
                  overall === 'PASS'
                    ? 'text-emerald-400'
                    : overall === 'FAIL'
                    ? 'text-rose-400'
                    : 'text-amber-400'
                }`}
              >
                {overall}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {overall === 'PASS'
                  ? 'All required OIML R 76-1 tests have been executed and satisfy permissible error limits.'
                  : overall === 'FAIL'
                  ? 'Instrument fails to meet legal metrology compliance tolerances.'
                  : `Evaluation is in-progress: ${missingCount} applicable test(s) have not yet been completed.`}
              </p>
            </div>
          </div>

          {/* Submit for Review Action Button */}
          <button
            type="button"
            onClick={onSubmitForReview}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 transition-all duration-200 flex-shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Submit Completed Evaluation for Review</span>
          </button>
        </div>
      </div>

      {/* 4. Complete Test-by-Test Matrix Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          Standardized Test Evaluation Matrix
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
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
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {OIML_TESTS_METADATA.map((meta) => {
                const isApplicable = applicability?.tests?.find((t) => t.testType === meta.id)?.applicable ?? true;
                const result = testResults[meta.id];

                return (
                  <tr key={meta.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-500">#{meta.number}</td>
                    <td className="p-3 font-medium text-slate-200">
                      {meta.name}
                    </td>
                    <td className="p-3 font-mono text-slate-400 text-[11px]">
                      {meta.clause}
                    </td>
                    <td className="p-3 text-center">
                      {isApplicable ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                          Applicable
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] text-slate-500 bg-slate-800/40 border border-slate-800">
                          Waived
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {!isApplicable ? (
                        <span className="text-slate-500 font-mono">-</span>
                      ) : result?.verdict === 'PASS' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                          PASS
                        </span>
                      ) : result?.verdict === 'FAIL' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                          FAIL
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] text-slate-400 bg-slate-800 border border-slate-700">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-300 text-[11px] max-w-xs truncate">
                      {result?.explanation || (!isApplicable ? 'Test waived for this verification context' : 'Awaiting data recording')}
                    </td>
                    <td className="p-3 text-center">
                      {isApplicable && (
                        <button
                          type="button"
                          onClick={() => onSelectTest(meta.id)}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium underline"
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
