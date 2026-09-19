import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MinusCircle,
  FileCheck,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { OIML_TESTS_METADATA } from '../constants/oimlTests';

export default function TestNavigationSidebar({
  activeTestId,
  onSelectTest,
  applicability,
  testResults,
  onOpenSummary,
  isSummaryActive,
}) {
  const applicabilityMap = new Map(
    applicability?.tests?.map((t) => [t.testType, t.applicable]) || []
  );

  const categories = [
    { name: 'Priority Metrological Tests', tests: ['accuracy', 'repeatability', 'eccentricity', 'discrimination', 'warm_up'] },
    { name: 'Metrological Devices', tests: ['zero_setting', 'tare'] },
    { name: 'Time & Stability Tests', tests: ['creep', 'zero_return', 'span_stability'] },
    { name: 'Environmental Chamber', tests: ['temperature', 'temperature_effect_zero'] },
    { name: 'Influence Factor Tests', tests: ['tilt', 'power_supply'] },
  ];

  const executedCount = Object.keys(testResults || {}).length;
  const applicableCount = applicability?.applicableCount || 14;

  return (
    <aside className="w-80 bg-slate-900/95 border-r border-slate-800 flex flex-col h-[calc(100vh-61px)] sticky top-[61px] overflow-y-auto">
      {/* Session Progress Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="font-semibold uppercase tracking-wider text-[11px] text-slate-300">
            Applicable Tests Progress
          </span>
          <span className="font-mono text-cyan-400 font-bold">
            {executedCount} / {applicableCount}
          </span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-300 rounded-full"
            style={{ width: `${Math.min(100, Math.round((executedCount / Math.max(1, applicableCount)) * 100))}%` }}
          />
        </div>
      </div>

      {/* Test List by Category */}
      <div className="p-3 space-y-5 flex-1">
        {categories.map((category) => {
          const catTests = OIML_TESTS_METADATA.filter((t) =>
            category.tests.includes(t.id)
          );

          if (catTests.length === 0) return null;

          return (
            <div key={category.name} className="space-y-1.5">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">
                {category.name}
              </h3>

              <div className="space-y-1">
                {catTests.map((test) => {
                  const isApplicable = applicabilityMap.has(test.id)
                    ? applicabilityMap.get(test.id)
                    : true;
                  const result = testResults[test.id];
                  const isActive = !isSummaryActive && activeTestId === test.id;

                  let statusIcon = <Clock className="w-3.5 h-3.5 text-slate-500" />;
                  let statusBadge = (
                    <span className="text-[10px] text-slate-500 bg-slate-800/80 px-1.5 py-0.5 rounded">
                      Pending
                    </span>
                  );

                  if (!isApplicable) {
                    statusIcon = <MinusCircle className="w-3.5 h-3.5 text-slate-600" />;
                    statusBadge = (
                      <span className="text-[9px] text-slate-500 bg-slate-800/40 px-1.5 py-0.5 rounded border border-slate-800">
                        Waived
                      </span>
                    );
                  } else if (result?.verdict === 'PASS') {
                    statusIcon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/50">
                        PASS
                      </span>
                    );
                  } else if (result?.verdict === 'FAIL') {
                    statusIcon = <XCircle className="w-3.5 h-3.5 text-rose-400" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-rose-300 bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-800/50">
                        FAIL
                      </span>
                    );
                  } else if (result?.verdict) {
                    statusIcon = <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />;
                    statusBadge = (
                      <span className="text-[10px] font-medium text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-800/50">
                        {result.verdict}
                      </span>
                    );
                  }

                  return (
                    <button
                      key={test.id}
                      onClick={() => onSelectTest(test.id)}
                      disabled={!isApplicable}
                      className={`w-full text-left rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 transition-all duration-150 ${
                        isActive
                          ? 'bg-indigo-600/20 border border-indigo-500 text-white shadow-sm'
                          : isApplicable
                          ? 'hover:bg-slate-800/70 text-slate-300'
                          : 'opacity-40 hover:opacity-50 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {statusIcon}
                        <div className="truncate">
                          <div className="text-xs font-medium truncate flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-slate-400">
                              {test.number}.
                            </span>
                            {test.shortName}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {statusBadge}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Overall Verdict / Report Hand-off Link */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60">
        <button
          onClick={onOpenSummary}
          className={`w-full rounded-xl px-3 py-2.5 flex items-center justify-between text-xs font-semibold transition-all ${
            isSummaryActive
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 ring-1 ring-emerald-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-emerald-400" />
            <span>Evaluation Verdict Summary</span>
          </div>
          <ChevronRight className="w-4 h-4 opacity-70" />
        </button>
      </div>
    </aside>
  );
}
