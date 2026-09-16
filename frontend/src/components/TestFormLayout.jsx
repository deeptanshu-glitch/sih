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
  loading,
  result,
  validationError,
}) {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* 1. Test Header & OIML Reference */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                Test #{testMetadata.number}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {testMetadata.category}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
              {testMetadata.name}
            </h2>
          </div>

          <div className="text-right sm:self-start">
            <span className="inline-block font-mono text-[11px] text-cyan-300 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded-md">
              {testMetadata.clause}
            </span>
          </div>
        </div>

        {/* Test Purpose & Description */}
        <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
          {testMetadata.description}
        </p>

        {/* Instrument Limits & Spec HUD */}
        {instrument && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] text-slate-300">
            <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Accuracy Class</span>
              <span className="font-bold text-indigo-300">Class {instrument.accuracyClass}</span>
            </div>
            <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Max Capacity (Max)</span>
              <span className="font-bold text-white">{instrument.maxCapacity} g</span>
            </div>
            <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Min Capacity (Min)</span>
              <span className="font-bold text-white">{instrument.minCapacity} g</span>
            </div>
            <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Scale Interval (e)</span>
              <span className="font-bold text-cyan-300">{instrument.verificationScaleInterval} g</span>
            </div>
            <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Indication Type</span>
              <span className="font-bold text-slate-300 truncate block">{instrument.indicationType}</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Test Observation Input Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            Observation Data Entry
          </h3>
          <div className="flex items-center gap-2">
            {onLoadPreset && (
              <button
                type="button"
                onClick={onLoadPreset}
                className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-800/60 px-2.5 py-1.5 rounded-lg transition-colors"
                title="Fill form with verified test sample points"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Auto-Fill Sample Data</span>
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg transition-colors"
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
          <div className="bg-rose-950/40 border border-rose-800/80 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-300 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold">Validation Guard Triggered:</strong>
              <span>{validationError}</span>
            </div>
          </div>
        )}

        {/* Render child form inputs */}
        <div className="space-y-4">{children}</div>

        {/* Submit & Calculate Actions */}
        <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Calculation Engine: <span className="text-slate-300 font-medium">Deterministic OIML R-76 Rules</span>
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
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
          className={`border rounded-2xl p-5 sm:p-6 shadow-2xl transition-all duration-300 ${
            result.verdict === 'PASS'
              ? 'bg-emerald-950/20 border-emerald-800/60'
              : result.verdict === 'FAIL'
              ? 'bg-rose-950/20 border-rose-800/60'
              : 'bg-amber-950/20 border-amber-800/60'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
            <div className="flex items-center gap-3">
              {result.verdict === 'PASS' ? (
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              ) : result.verdict === 'FAIL' ? (
                <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <XCircle className="w-6 h-6" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <AlertCircle className="w-6 h-6" />
                </div>
              )}

              <div>
                <div className="text-xs uppercase font-bold tracking-wider text-slate-400">
                  Test Verdict Outcome
                </div>
                <div
                  className={`text-2xl font-extrabold tracking-tight ${
                    result.verdict === 'PASS'
                      ? 'text-emerald-400'
                      : result.verdict === 'FAIL'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}
                >
                  {result.verdict}
                </div>
              </div>
            </div>

            {/* Allowed MPE Badge */}
            {result.appliedMPE !== undefined && result.appliedMPE !== null && (
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2 text-right">
                <span className="text-[11px] text-slate-400 block">Allowed Tolerance (MPE)</span>
                <span className="font-mono text-base font-bold text-cyan-300">
                  ± {typeof result.appliedMPE === 'number' ? result.appliedMPE : JSON.stringify(result.appliedMPE)} g
                </span>
              </div>
            )}
          </div>

          {/* Explanation String */}
          <div className="mt-4 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm text-slate-200 font-medium">
            <span className="text-slate-400 font-semibold block text-[11px] mb-1">
              Deterministic Rule Explanation:
            </span>
            {result.explanation || (result.verdict === 'PASS' ? 'Test observations satisfy OIML tolerance limits.' : 'Tolerance exceeded.')}
          </div>

          {/* Detailed Calculations Explorer */}
          {result.calculations && (
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <span className="text-slate-400 text-xs font-semibold block mb-2">
                Calculated Intermediates & Limits:
              </span>
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 overflow-x-auto text-[11px] font-mono text-slate-300">
                <pre>{JSON.stringify(result.calculations, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
