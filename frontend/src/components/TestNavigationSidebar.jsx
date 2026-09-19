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
    { name: '1. Priority Metrological Tests', tests: ['accuracy', 'repeatability', 'eccentricity', 'discrimination', 'warm_up'] },
    { name: '2. Metrological Devices', tests: ['zero_setting', 'tare'] },
    { name: '3. Time & Stability Tests', tests: ['creep', 'zero_return', 'span_stability'] },
    { name: '4. Environmental Chamber', tests: ['temperature', 'temperature_effect_zero'] },
    { name: '5. Influence Factor Tests', tests: ['tilt', 'power_supply'] },
  ];

  const executedCount = Object.keys(testResults || {}).length;
  const applicableCount = applicability?.applicableCount || 14;

  return (
    <aside className="w-full md:w-80 bg-[#FFFFFF] border-r border-slate-300 flex flex-col h-auto md:h-[calc(100vh-140px)] md:sticky md:top-[100px] overflow-y-auto shadow-sm">
      {/* Session Progress Header */}
      <div className="p-3.5 bg-[#F8F9FA] border-b border-slate-300">
        <div className="flex items-center justify-between text-xs text-slate-700 mb-1.5 font-bold">
          <span className="uppercase tracking-wider text-[11px] text-[#003366]">
            Applicable Tests Progress
          </span>
          <span className="font-mono text-[#003366] bg-slate-200 px-2 py-0.5 rounded-[2px] border border-slate-300">
            {executedCount} / {applicableCount}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-[2px] h-2 overflow-hidden border border-slate-300">
          <div
            className="bg-[#003366] h-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round((executedCount / Math.max(1, applicableCount)) * 100))}%` }}
          />
        </div>
      </div>

      {/* Test List by Category */}
      <div className="p-2 space-y-4 flex-1">
        {categories.map((category) => {
          const catTests = OIML_TESTS_METADATA.filter((t) =>
            category.tests.includes(t.id)
          );

          if (catTests.length === 0) return null;

          return (
            <div key={category.name} className="space-y-1">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#003366] bg-slate-100 px-2.5 py-1 border-l-2 border-[#003366]">
                {category.name}
              </h3>

              <div className="space-y-0.5 pt-0.5">
                {catTests.map((test) => {
                  const isApplicable = applicabilityMap.has(test.id)
                    ? applicabilityMap.get(test.id)
                    : true;
                  const result = testResults[test.id];
                  const isActive = !isSummaryActive && activeTestId === test.id;

                  let statusIcon = <Clock className="w-3.5 h-3.5 text-slate-400" />;
                  let statusBadge = (
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-[2px] border border-slate-300">
                      Pending
                    </span>
                  );

                  if (!isApplicable) {
                    statusIcon = <MinusCircle className="w-3.5 h-3.5 text-slate-400" />;
                    statusBadge = (
                      <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-[2px] border border-slate-200">
                        Waived
                      </span>
                    );
                  } else if (result?.verdict === 'PASS') {
                    statusIcon = <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-[#15803D] bg-green-50 px-1.5 py-0.5 rounded-[2px] border border-green-300">
                        PASS
                      </span>
                    );
                  } else if (result?.verdict === 'FAIL') {
                    statusIcon = <XCircle className="w-3.5 h-3.5 text-[#B91C1C]" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-[#B91C1C] bg-red-50 px-1.5 py-0.5 rounded-[2px] border border-red-300">
                        FAIL
                      </span>
                    );
                  } else if (result?.verdict) {
                    statusIcon = <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />;
                    statusBadge = (
                      <span className="text-[10px] font-medium text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-[2px] border border-amber-300">
                        {result.verdict}
                      </span>
                    );
                  }

                  return (
                    <button
                      key={test.id}
                      onClick={() => onSelectTest(test.id)}
                      disabled={!isApplicable}
                      className={`w-full text-left px-2.5 py-2 flex items-center justify-between gap-2 transition-all duration-150 rounded-[2px] ${
                        isActive
                          ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                          : isApplicable
                          ? 'hover:bg-slate-100 text-slate-800 border-l-4 border-l-transparent'
                          : 'opacity-50 text-slate-400 cursor-not-allowed border-l-4 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {statusIcon}
                        <div className="truncate">
                          <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-slate-500">
                              {test.number}.
                            </span>
                            <span className="truncate">{test.shortName}</span>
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

      {/* Overall Verdict Link */}
      <div className="p-3 border-t border-slate-300 bg-[#F8F9FA]">
        <button
          onClick={onOpenSummary}
          className={`w-full rounded-[2px] px-3 py-2.5 flex items-center justify-between text-xs font-bold transition-all border ${
            isSummaryActive
              ? 'bg-[#003366] text-white border-[#002244] shadow-sm'
              : 'bg-white hover:bg-slate-50 text-[#003366] border-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-[#FF9933]" />
            <span>Evaluation Compliance Summary</span>
          </div>
          <ChevronRight className="w-4 h-4 opacity-70" />
        </button>
      </div>
    </aside>
  );
}
