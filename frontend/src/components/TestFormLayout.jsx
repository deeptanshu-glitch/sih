import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Calculator,
  Layers,
} from 'lucide-react';

export default function TestFormLayout({
  testMetadata,
  instrument,
  children,
  onSubmit,
  onLoadPreset,
  onReset,
  loading,
  result,
  validationError,
}) {
  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-8">
      {/* 1. Test Header & OIML Reference */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300 pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-slate-100 text-[#003366] px-2 py-0.5 rounded-[2px] border border-slate-300">
                Test #{testMetadata.number}
              </span>
              <span className="text-xs text-slate-600 font-semibold">
                {testMetadata.category}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#003366] tracking-tight mt-1">
              {testMetadata.name}
            </h2>
          </div>

          <div className="text-right sm:self-start">
            <span className="inline-block font-mono text-xs text-slate-800 bg-slate-100 border border-slate-300 px-2.5 py-1 rounded-[2px] font-bold">
              {testMetadata.clause}
            </span>
          </div>
        </div>

        {/* Test Purpose & Description */}
        <p className="text-xs sm:text-sm text-slate-700 mt-2.5 leading-relaxed">
          {testMetadata.description}
        </p>

        {/* Instrument Limits & Spec HUD */}
        {instrument && (
          <div className="mt-3.5 pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
            <div className="bg-[#F8F9FA] px-2.5 py-1.5 rounded-[2px] border border-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Accuracy Class</span>
              <span className="font-bold text-[#003366]">Class {instrument.accuracyClass}</span>
            </div>
            <div className="bg-[#F8F9FA] px-2.5 py-1.5 rounded-[2px] border border-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Max Capacity (Max)</span>
              <span className="font-bold text-slate-900">{instrument.maxCapacity} g</span>
            </div>
            <div className="bg-[#F8F9FA] px-2.5 py-1.5 rounded-[2px] border border-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Min Capacity (Min)</span>
              <span className="font-bold text-slate-900">{instrument.minCapacity} g</span>
            </div>
            <div className="bg-[#F8F9FA] px-2.5 py-1.5 rounded-[2px] border border-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Scale Interval (e)</span>
              <span className="font-bold text-[#003366]">{instrument.verificationScaleInterval} g</span>
            </div>
            <div className="bg-[#F8F9FA] px-2.5 py-1.5 rounded-[2px] border border-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Indication Type</span>
              <span className="font-bold text-slate-900 truncate block">{instrument.indicationType}</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Test Observation Input Form */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#003366]" />
            <span>Observation Data Entry & Recording</span>
          </h3>
          <div className="flex items-center gap-2">
            {onLoadPreset && (
              <button
                type="button"
                onClick={onLoadPreset}
                className="inline-flex items-center gap-1 text-xs text-[#003366] hover:bg-slate-100 bg-white border border-slate-300 px-2.5 py-1.5 rounded-[2px] font-semibold transition-colors"
                title="Fill form with verified test sample points"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF9933]" />
                <span>Auto-Fill Sample Data</span>
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs text-slate-700 hover:bg-slate-100 bg-white border border-slate-300 px-2.5 py-1.5 rounded-[2px] font-semibold transition-colors"
                title="Clear entered observations"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Validation Errors Notice */}
        {validationError && (
          <div className="bg-[#FEF2F2] border border-[#DC2626] rounded-[2px] p-3 flex items-start gap-2.5 text-[#B91C1C] text-xs">
            <AlertCircle className="w-4 h-4 text-[#DC2626] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Validation Error:</strong>
              <span>{validationError}</span>
            </div>
          </div>
        )}

        {/* Render child form inputs */}
        <div className="space-y-4">{children}</div>

        {/* Submit & Calculate Actions */}
        <div className="border-t border-slate-300 pt-3.5 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            Rules Engine: <span className="text-slate-900 font-bold">Deterministic OIML R-76 Tolerances</span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs px-6 py-2 rounded-[2px] shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <Calculator className="w-4 h-4" />
            )}
            <span>Calculate & Verify Test</span>
          </button>
        </div>
      </div>

      {/* 3. Immediate Real-time Verdict & Calculation Breakdown */}
      {result && (
        <div
          className={`border rounded-[2px] p-5 shadow-sm transition-all ${
            result.verdict === 'PASS'
              ? 'bg-[#F0FDF4] border-[#16A34A]'
              : result.verdict === 'FAIL'
              ? 'bg-[#FEF2F2] border-[#DC2626]'
              : 'bg-[#FFFBEB] border-[#D97706]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300/80 pb-3.5">
            <div className="flex items-center gap-3">
              {result.verdict === 'PASS' ? (
                <div className="w-9 h-9 rounded-full bg-green-100 border border-[#16A34A] flex items-center justify-center text-[#15803D]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              ) : result.verdict === 'FAIL' ? (
                <div className="w-9 h-9 rounded-full bg-red-100 border border-[#DC2626] flex items-center justify-center text-[#B91C1C]">
                  <XCircle className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-full bg-amber-100 border border-[#D97706] flex items-center justify-center text-[#C2410C]">
                  <AlertCircle className="w-5 h-5" />
                </div>
              )}

              <div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-700">
                  Legal Metrology Outcome
                </div>
                <div
                  className={`text-xl font-extrabold tracking-tight ${
                    result.verdict === 'PASS'
                      ? 'text-[#15803D]'
                      : result.verdict === 'FAIL'
                      ? 'text-[#B91C1C]'
                      : 'text-[#C2410C]'
                  }`}
                >
                  {result.verdict}
                </div>
              </div>
            </div>

            {/* Allowed MPE Badge */}
            {result.appliedMPE !== undefined && result.appliedMPE !== null && (
              <div className="bg-white border border-slate-300 rounded-[2px] px-3.5 py-1.5 text-right shadow-xs">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Allowed Tolerance (MPE)</span>
                <span className="font-mono text-sm font-bold text-[#003366]">
                  ± {typeof result.appliedMPE === 'number' ? result.appliedMPE : JSON.stringify(result.appliedMPE)} g
                </span>
              </div>
            )}
          </div>

          {/* Explanation String */}
          <div className="mt-3.5 p-3 rounded-[2px] bg-white border border-slate-300 text-xs text-slate-800">
            <span className="text-[#003366] font-bold block text-xs mb-0.5">
              Evaluation Finding:
            </span>
            {result.explanation || (result.verdict === 'PASS' ? 'Test observations satisfy OIML tolerance limits.' : 'Tolerance exceeded.')}
          </div>

          {/* Detailed Calculations Explorer */}
          {result.calculations && (
            <div className="mt-3.5 pt-3 border-t border-slate-300/80">
              <span className="text-slate-700 text-xs font-bold block mb-1.5">
                Calculated Intermediates & Tolerances:
              </span>
              <div className="bg-[#F8F9FA] rounded-[2px] p-3 border border-slate-300 overflow-x-auto text-xs font-mono text-slate-900">
                <pre>{JSON.stringify(result.calculations, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
