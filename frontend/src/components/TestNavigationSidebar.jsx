import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MinusCircle,
  FileCheck,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Info,
  RefreshCw,
} from 'lucide-react';
import { OIML_TESTS_METADATA } from '../constants/oimlTests';
import { fetchAiRecommendedTests } from '../services/api';

export default function TestNavigationSidebar({
  activeTestId,
  onSelectTest,
  applicability,
  testResults,
  onOpenSummary,
  isSummaryActive,
  instrument,
  evaluationType,
}) {
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [isAiRecommending, setIsAiRecommending] = useState(false);

  const handleFetchAiRecommendations = async () => {
    setIsAiRecommending(true);
    try {
      const data = await fetchAiRecommendedTests(
        instrument || {},
        evaluationType || 'pattern_approval'
      );
      if (data && data.recommendedTests) {
        const recMap = new Map();
        data.recommendedTests.forEach((t) => recMap.set(t.testType, t));
        setAiRecommendations(recMap);
      }
    } catch (err) {
      console.warn('AI test recommendation fallback:', err.message);
    } finally {
      setIsAiRecommending(false);
    }
  };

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
    <aside className="w-80 bg-white border-r border-slate-200 flex flex-col h-[calc(100vh-61px)] sticky top-[61px] overflow-y-auto">
      {/* Session Progress Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span className="font-bold uppercase tracking-wider text-[11px] text-[#003366]">
            Applicable Tests Progress
          </span>
          <span className="font-mono text-[#003366] font-bold">
            {executedCount} / {applicableCount}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-[#003366] h-full transition-all duration-300 rounded-full"
            style={{ width: `${Math.min(100, Math.round((executedCount / Math.max(1, applicableCount)) * 100))}%` }}
          />
        </div>

        {/* AI Recommend Tests Action Button */}
        <button
          type="button"
          onClick={handleFetchAiRecommendations}
          disabled={isAiRecommending}
          className="w-full py-1.5 px-2.5 rounded bg-white hover:bg-slate-100 border border-blue-300 text-[#003366] text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
        >
          {isAiRecommending ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#003366]" />
              <span>Analyzing Parameters...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{aiRecommendations ? 'Refresh AI Recommendations' : 'AI Recommend Tests'}</span>
            </>
          )}
        </button>
      </div>

      {/* Test List by Category */}
      <div className="p-3 space-y-4 flex-1">
        {categories.map((category) => {
          const catTests = OIML_TESTS_METADATA.filter((t) =>
            category.tests.includes(t.id)
          );

          if (catTests.length === 0) return null;

          return (
            <div key={category.name} className="space-y-1">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-0.5">
                {category.name}
              </h3>

              <div className="space-y-1">
                {catTests.map((test) => {
                  const isApplicable = applicabilityMap.has(test.id)
                    ? applicabilityMap.get(test.id)
                    : true;
                  const result = testResults[test.id];
                  const isActive = !isSummaryActive && activeTestId === test.id;
                  const aiRec = aiRecommendations?.get(test.id);

                  let statusIcon = <Clock className="w-3.5 h-3.5 text-slate-400" />;
                  let statusBadge = (
                    <span className="text-[10px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-medium">
                      Pending
                    </span>
                  );

                  if (!isApplicable) {
                    statusIcon = <MinusCircle className="w-3.5 h-3.5 text-slate-300" />;
                    statusBadge = (
                      <span className="text-[9px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                        Waived
                      </span>
                    );
                  } else if (result?.verdict === 'PASS') {
                    statusIcon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-300">
                        PASS
                      </span>
                    );
                  } else if (result?.verdict === 'FAIL') {
                    statusIcon = <XCircle className="w-3.5 h-3.5 text-rose-600" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-rose-800 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-300">
                        FAIL
                      </span>
                    );
                  } else if (result?.verdict) {
                    statusIcon = <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />;
                    statusBadge = (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-300">
                        {result.verdict}
                      </span>
                    );
                  }

                  return (
                    <button
                      key={test.id}
                      onClick={() => onSelectTest(test.id)}
                      disabled={!isApplicable}
                      className={`w-full text-left rounded-md px-2.5 py-2 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#003366] text-white shadow-xs font-semibold'
                          : isApplicable
                          ? 'hover:bg-slate-100 text-slate-700'
                          : 'opacity-40 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {statusIcon}
                        <div className="truncate">
                          <div className={`text-xs truncate flex items-center gap-1.5 ${isActive ? 'text-white' : 'text-slate-800'}`}>
                            <span className={`font-mono text-[11px] ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                              {test.number}.
                            </span>
                            <span>{test.shortName}</span>
                          </div>
                          {aiRec && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <span
                                className={`text-[8.5px] font-bold px-1 py-0.2 rounded flex items-center gap-0.5 ${
                                  aiRec.recommended
                                    ? isActive
                                      ? 'bg-amber-400/30 text-amber-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                                    : isActive
                                    ? 'bg-white/20 text-blue-100'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Sparkles className="w-2 h-2" />
                                {aiRec.recommended ? `AI: ${aiRec.priority || 'Rec'}` : 'AI: Waived'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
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
      <div className="p-3 border-t border-slate-200 bg-slate-50">
        <button
          onClick={onOpenSummary}
          className={`w-full rounded-md px-3 py-2 flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
            isSummaryActive
              ? 'bg-[#003366] text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <FileCheck className={`w-4 h-4 ${isSummaryActive ? 'text-white' : 'text-[#003366]'}`} />
            <span>Evaluation Verdict Summary</span>
          </div>
          <ChevronRight className="w-4 h-4 opacity-70" />
        </button>
      </div>
    </aside>
  );
}
