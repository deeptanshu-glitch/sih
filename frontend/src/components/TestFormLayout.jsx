import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Zap,
  RotateCcw,
  Sparkles,
  Calculator,
  FileCode,
  Layers,
} from 'lucide-react';

export default function TestFormLayout({
  testMetadata,
  instrument,
  children,
  onSubmit,
  onLoadPreset,
  onReset,
  onAutoFill,
  onClear,
  loading,
  result,
  validationError,
}) {
  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* 1. Test Header & OIML Reference */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-blue-50 text-[#003366] px-2.5 py-0.5 rounded border border-blue-200">
                Test #{testMetadata.number}
              </span>
              <span className="text-xs text-slate-500 font-semibold">
                {testMetadata.category}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1.5">
              {testMetadata.name}
            </h2>
          </div>

          <div className="text-right sm:self-start">
            <span className="inline-block font-mono text-xs font-bold text-[#003366] bg-blue-50 border border-blue-200 px-3 py-1 rounded">
              {testMetadata.clause}
            </span>
          </div>
        </div>

        {/* Test Purpose & Description */}
        <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
          {testMetadata.description}
        </p>

        {/* Instrument Limits & Spec HUD */}
        {instrument && (
          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs text-slate-700">
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Accuracy Class</span>
              <span className="font-bold text-[#003366]">Class {instrument.accuracyClass}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Max Capacity</span>
              <span className="font-bold font-mono text-slate-900">{instrument.maxCapacity} g</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Min Capacity</span>
              <span className="font-bold font-mono text-slate-900">{instrument.minCapacity} g</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Scale Interval (e)</span>
              <span className="font-bold font-mono text-[#003366]">{instrument.verificationScaleInterval} g</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Indication Type</span>
              <span className="font-semibold text-slate-800 truncate block">{instrument.indicationType}</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Test Observation Input Form */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#003366]" />
            Observation Data Entry
          </h3>
          <div className="flex items-center gap-2">
            {(onLoadPreset || onAutoFill) && (
              <button
                type="button"
                onClick={onLoadPreset || onAutoFill}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#003366] hover:bg-blue-50 bg-white border border-blue-300 px-2.5 py-1.5 rounded transition-all cursor-pointer shadow-xs"
                title="Fill form with verified test sample points"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#003366]" />
                <span>Auto-Fill Sample Data</span>
              </button>
            )}
            {(onReset || onClear) && (
              <button
                type="button"
                onClick={onReset || onClear}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-white border border-slate-300 px-2.5 py-1.5 rounded transition-all cursor-pointer shadow-xs"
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
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3.5 flex items-start gap-2.5 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Validation Guard Triggered:</strong>
              <span>{validationError}</span>
            </div>
          </div>
        )}

        {/* Render child form inputs */}
        <div className="space-y-4">{children}</div>

        {/* Submit & Calculate Actions */}
        <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Calculation Engine: <span className="text-slate-800 font-bold">Deterministic OIML R-76 Rules</span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#0B3A82] hover:bg-[#082A5E] text-white font-bold text-xs px-6 py-2.5 rounded shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Calculator className="w-4 h-4" />
            )}
            <span>Calculate / Submit Test</span>
          </button>
        </div>
      </div>

      {/* 3. Immediate Real-time Verdict & Calculation Breakdown */}
      {result && (
        <div
          className={`border rounded-lg p-5 sm:p-6 shadow-xs transition-all duration-200 ${
            result.verdict === 'PASS'
              ? 'bg-emerald-50/80 border-emerald-300'
              : result.verdict === 'FAIL'
              ? 'bg-rose-50/80 border-rose-300'
              : 'bg-amber-50/80 border-amber-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div className="flex items-center gap-3">
              {result.verdict === 'PASS' ? (
                <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              ) : result.verdict === 'FAIL' ? (
                <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700">
                  <XCircle className="w-6 h-6" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                  <AlertCircle className="w-6 h-6" />
                </div>
              )}

              <div>
                <div className="text-[11px] uppercase font-bold tracking-wider text-slate-600">
                  Test Verdict Outcome
                </div>
                <div
                  className={`text-2xl font-black tracking-tight ${
                    result.verdict === 'PASS'
                      ? 'text-emerald-800'
                      : result.verdict === 'FAIL'
                      ? 'text-rose-800'
                      : 'text-amber-800'
                  }`}
                >
                  {result.verdict}
                </div>
              </div>
            </div>

            {/* Allowed MPE Badge */}
            {result.appliedMPE !== undefined && result.appliedMPE !== null && (
              <div className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-right shadow-xs">
                <span className="text-[11px] text-slate-500 block font-semibold">Allowed Tolerance (MPE)</span>
                <span className="font-mono text-base font-bold text-[#003366]">
                  ± {typeof result.appliedMPE === 'number' ? result.appliedMPE : JSON.stringify(result.appliedMPE)} g
                </span>
              </div>
            )}
          </div>

          {/* Explanation String */}
          <div className="mt-4 p-3.5 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 font-medium">
            <span className="text-slate-500 font-bold block text-[11px] mb-1 uppercase tracking-wider">
              Deterministic Rule Explanation:
            </span>
            {result.explanation || (result.verdict === 'PASS' ? 'Test observations satisfy OIML tolerance limits.' : 'Tolerance exceeded.')}
          </div>

          {/* Detailed Calculations Explorer */}
          {result.calculations && (
            <div className="mt-4 pt-3 border-t border-slate-200">
              <span className="text-slate-600 text-xs font-bold block mb-2">
                Calculated Intermediates & Limits:
              </span>
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 overflow-x-auto text-[11px] font-mono text-slate-800">
                <pre>{JSON.stringify(result.calculations, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
