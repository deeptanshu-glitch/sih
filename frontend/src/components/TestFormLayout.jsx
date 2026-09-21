import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Calculator,
  Layers,
  TableProperties,
} from 'lucide-react';

function CalculationsTable({ calculations }) {
  if (!calculations) return null;

  let parsedCalculations = calculations;
  if (typeof calculations === 'string') {
    try {
      parsedCalculations = JSON.parse(calculations);
    } catch {
      parsedCalculations = null;
    }
  }

  if (!parsedCalculations) return null;

  // 1. Extract Points Array (Accuracy, Tare, Repeatability, etc.)
  const points =
    Array.isArray(parsedCalculations.points)
      ? parsedCalculations.points
      : Array.isArray(parsedCalculations.results)
      ? parsedCalculations.results
      : Array.isArray(parsedCalculations)
      ? parsedCalculations
      : null;

  // 2. Extract Other Arrays (e.g. checkpoints, runs, testConditions, measurements)
  const checkpoints = Array.isArray(parsedCalculations.checkpoints) ? parsedCalculations.checkpoints : null;
  const runs = Array.isArray(parsedCalculations.runs) ? parsedCalculations.runs : null;
  const testConditions = Array.isArray(parsedCalculations.testConditions) ? parsedCalculations.testConditions : null;
  const measurements = Array.isArray(parsedCalculations.measurements) ? parsedCalculations.measurements : null;
  const readings = Array.isArray(parsedCalculations.readings) ? parsedCalculations.readings : null;

  // 3. Extract Scalar Key-Value Pairs
  const scalarEntries = Object.entries(parsedCalculations).filter(
    ([key, val]) =>
      !Array.isArray(val) &&
      typeof val !== 'object' &&
      key !== 'points' &&
      key !== 'checkpoints' &&
      key !== 'runs' &&
      key !== 'testConditions' &&
      key !== 'measurements' &&
      key !== 'readings'
  );

  return (
    <div className="space-y-3">
      {/* Scalar Metrics Bar */}
      {scalarEntries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {scalarEntries.map(([key, val]) => (
            <div key={key} className="bg-[#F8FAFC] border border-slate-300 rounded-[2px] p-2">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block capitalize truncate">
                {key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
              </span>
              <span className="font-mono font-bold text-slate-900 text-xs truncate block mt-0.5">
                {typeof val === 'number' ? Math.round(val * 1e4) / 1e4 : String(val)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Primary Points Table - GIGW NIC Blue Header */}
      {points && points.length > 0 && (
        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#003366] text-white uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-[#002244] w-10 text-center">#</th>
                <th className="p-2.5 border-r border-[#002244]">Load (g)</th>
                <th className="p-2.5 border-r border-[#002244]">Direction</th>
                <th className="p-2.5 border-r border-[#002244]">Indication (g)</th>
                <th className="p-2.5 border-r border-[#002244]">Delta L (g)</th>
                <th className="p-2.5 border-r border-[#002244]">Corrected P (g)</th>
                <th className="p-2.5 border-r border-[#002244]">Error Ec (g)</th>
                <th className="p-2.5 border-r border-[#002244]">Applied MPE (g)</th>
                <th className="p-2.5 text-center">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {points.map((p, idx) => {
                const loadVal = p.load !== undefined ? p.load : p.L !== undefined ? p.L : '-';
                const dirVal = p.direction ? (p.direction === 'increasing' ? '▲ Inc' : '▼ Dec') : '-';
                const indVal = p.indication !== undefined ? p.indication : p.I !== undefined ? p.I : '-';
                const deltaVal = p.deltaL !== null && p.deltaL !== undefined ? p.deltaL : '-';
                const pVal = p.P !== undefined ? p.P : p.correctedP !== undefined ? p.correctedP : indVal;
                const ecVal = p.Ec !== undefined ? p.Ec : p.error !== undefined ? p.error : p.E !== undefined ? p.E : '-';
                const mpeVal =
                  p.appliedMPE !== undefined
                    ? `±${p.appliedMPE}`
                    : p.mpe !== undefined
                    ? `±${p.mpe}`
                    : '-';
                const isPass = p.verdict === 'PASS' || (typeof ecVal === 'number' && typeof p.appliedMPE === 'number' && Math.abs(ecVal) <= p.appliedMPE);
                const verdictStr = p.verdict || (isPass ? 'PASS' : 'FAIL');

                return (
                  <tr key={idx} className="even:bg-slate-50/70 hover:bg-slate-100/60 transition-colors">
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-500 text-center font-bold">
                      {idx + 1}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono font-semibold text-slate-900">
                      {loadVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 text-slate-700">
                      {dirVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-900">
                      {indVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-700">
                      {deltaVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono font-semibold text-slate-900">
                      {pVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono font-bold text-slate-900">
                      {ecVal}
                    </td>
                    <td className="p-2.5 border-r border-slate-300 font-mono text-slate-700">
                      {mpeVal}
                    </td>
                    <td className="p-2.5 text-center">
                      <span
                        className={`font-mono font-bold text-xs ${
                          verdictStr === 'PASS' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {verdictStr}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Checkpoints Breakdown Table (Warm-up etc.) */}
      {checkpoints && checkpoints.length > 0 && (
        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-[#003366] uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300 w-10 text-center">#</th>
                <th className="p-2.5 border-r border-slate-300">Time (min)</th>
                <th className="p-2.5 border-r border-slate-300">Zero Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Load Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Zero Drift (g)</th>
                <th className="p-2.5 text-center">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {checkpoints.map((cp, idx) => (
                <tr key={idx} className="even:bg-slate-50/70 hover:bg-slate-100/60">
                  <td className="p-2.5 border-r border-slate-300 font-mono text-slate-500 text-center">{idx + 1}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{cp.timeMinutes ?? cp.time} min</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{cp.zeroIndication ?? '-'}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{cp.loadIndication ?? '-'}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono font-bold">{cp.zeroDrift !== undefined ? `${cp.zeroDrift} g` : '-'}</td>
                  <td className="p-2.5 text-center">
                    <span className={`font-mono font-bold text-xs ${cp.verdict === 'PASS' || !cp.verdict ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {cp.verdict || 'PASS'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Voltage Conditions Breakdown (Power Supply) */}
      {testConditions && testConditions.length > 0 && (
        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-[#003366] uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300">Test Condition</th>
                <th className="p-2.5 border-r border-slate-300">Voltage (V)</th>
                <th className="p-2.5 border-r border-slate-300">Load (g)</th>
                <th className="p-2.5 border-r border-slate-300">Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Error Ec (g)</th>
                <th className="p-2.5 border-r border-slate-300">Applied MPE (g)</th>
                <th className="p-2.5 text-center">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {testConditions.map((c, idx) => (
                <tr key={idx} className="even:bg-slate-50/70 hover:bg-slate-100/60">
                  <td className="p-2.5 border-r border-slate-300 font-semibold text-slate-800">{c.condition}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{c.voltage} V</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{c.load}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{c.indication}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono font-bold text-slate-900">{c.Ec ?? c.error ?? '-'}</td>
                  <td className="p-2.5 border-r border-slate-300 font-mono">{c.appliedMPE ? `±${c.appliedMPE}` : '-'}</td>
                  <td className="p-2.5 text-center">
                    <span className={`font-mono font-bold text-xs ${c.verdict === 'PASS' || !c.verdict ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {c.verdict || 'PASS'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Repeatability Readings (if array of scalars) */}
      {readings && readings.length > 0 && typeof readings[0] === 'number' && (
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[2px] p-3 text-xs flex flex-wrap items-center gap-4">
          <span className="font-bold text-[#003366]">Recorded Observations:</span>
          {readings.map((r, idx) => (
            <span key={idx} className="font-mono bg-white border border-slate-300 px-2 py-0.5 rounded-[2px] text-slate-800">
              #{idx + 1}: <strong>{r} g</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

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
<<<<<<< Updated upstream
    <div className="max-w-5xl mx-auto space-y-5 pb-8">
      {/* 1. Test Header & OIML Reference */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-300 pb-3.5">
=======
    <div className="space-y-4">
      {/* 1. Test Header & OIML Reference - Pure White Card */}
      <div className="bg-white border border-[#D1D5DB] rounded-lg p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
>>>>>>> Stashed changes
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs bg-slate-100 text-[#003366] px-2 py-0.5 rounded-[2px] border border-slate-300">
                Test #{testMetadata.number}
              </span>
<<<<<<< Updated upstream
              <span className="text-xs text-slate-600 font-semibold">
                {testMetadata.category}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#003366] tracking-tight mt-1">
=======
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                {testMetadata.category}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#003366] tracking-tight mt-1">
>>>>>>> Stashed changes
              {testMetadata.name}
            </h2>
          </div>

          <div className="text-right sm:self-start">
<<<<<<< Updated upstream
            <span className="inline-block font-mono text-xs text-slate-800 bg-slate-100 border border-slate-300 px-2.5 py-1 rounded-[2px] font-bold">
=======
            <span className="inline-block font-mono text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 px-2.5 py-1 rounded-[3px]">
>>>>>>> Stashed changes
              {testMetadata.clause}
            </span>
          </div>
        </div>

        {/* Test Purpose & Description */}
<<<<<<< Updated upstream
        <p className="text-xs sm:text-sm text-slate-700 mt-2.5 leading-relaxed">
=======
        <p className="text-xs text-slate-600 mt-3 leading-relaxed">
>>>>>>> Stashed changes
          {testMetadata.description}
        </p>

        {/* Instrument Limits & Spec HUD - Clean Flat Data Grid */}
        {instrument && (
<<<<<<< Updated upstream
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
=======
          <div className="mt-4 border border-slate-300 rounded-[3px] overflow-hidden grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 text-xs">
            <div className="bg-white p-2.5">
              <span className="text-slate-500 block text-[10px] font-semibold uppercase bg-[#F3F4F6] -mx-2.5 -mt-2.5 px-2.5 py-1 border-b border-slate-200">
                Accuracy Class
              </span>
              <span className="font-bold text-[#003366] mt-1.5 block">Class {instrument.accuracyClass}</span>
            </div>
            <div className="bg-white p-2.5">
              <span className="text-slate-500 block text-[10px] font-semibold uppercase bg-[#F3F4F6] -mx-2.5 -mt-2.5 px-2.5 py-1 border-b border-slate-200">
                Max Capacity (Max)
              </span>
              <span className="font-bold text-slate-900 mt-1.5 block font-mono">{instrument.maxCapacity} g</span>
            </div>
            <div className="bg-white p-2.5">
              <span className="text-slate-500 block text-[10px] font-semibold uppercase bg-[#F3F4F6] -mx-2.5 -mt-2.5 px-2.5 py-1 border-b border-slate-200">
                Min Capacity (Min)
              </span>
              <span className="font-bold text-slate-900 mt-1.5 block font-mono">{instrument.minCapacity} g</span>
            </div>
            <div className="bg-white p-2.5">
              <span className="text-slate-500 block text-[10px] font-semibold uppercase bg-[#F3F4F6] -mx-2.5 -mt-2.5 px-2.5 py-1 border-b border-slate-200">
                Scale Interval (e)
              </span>
              <span className="font-bold text-[#003366] mt-1.5 block font-mono">{instrument.verificationScaleInterval} g</span>
            </div>
            <div className="bg-white p-2.5">
              <span className="text-slate-500 block text-[10px] font-semibold uppercase bg-[#F3F4F6] -mx-2.5 -mt-2.5 px-2.5 py-1 border-b border-slate-200">
                Indication Type
              </span>
              <span className="font-semibold text-slate-700 mt-1.5 block truncate">{instrument.indicationType}</span>
>>>>>>> Stashed changes
            </div>
          </div>
        )}
      </div>

<<<<<<< Updated upstream
      {/* 2. Main Test Observation Input Form */}
      <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#003366]" />
            <span>Observation Data Entry & Recording</span>
=======
      {/* 2. Main Test Observation Input Form - Pure White Card */}
      <div className="bg-white border border-[#D1D5DB] rounded-lg p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-xs font-bold text-[#003366] uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#003366]" />
            Observation Data Entry
>>>>>>> Stashed changes
          </h3>
          <div className="flex items-center gap-2">
            {onLoadPreset && (
              <button
                type="button"
                onClick={onLoadPreset}
<<<<<<< Updated upstream
                className="inline-flex items-center gap-1 text-xs text-[#003366] hover:bg-slate-100 bg-white border border-slate-300 px-2.5 py-1.5 rounded-[2px] font-semibold transition-colors"
                title="Fill form with verified test sample points"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF9933]" />
=======
                className="inline-flex items-center gap-1.5 text-xs text-[#003366] bg-[#F0F4F8] hover:bg-[#E2E8F0] border border-[#CBD5E1] px-3 py-1.5 rounded-[3px] font-semibold transition-colors cursor-pointer"
                title="Fill form with verified test sample points"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#003366]" />
>>>>>>> Stashed changes
                <span>Auto-Fill Sample Data</span>
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
<<<<<<< Updated upstream
                className="inline-flex items-center gap-1 text-xs text-slate-700 hover:bg-slate-100 bg-white border border-slate-300 px-2.5 py-1.5 rounded-[2px] font-semibold transition-colors"
=======
                className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 px-3 py-1.5 rounded-[3px] font-semibold transition-colors cursor-pointer"
>>>>>>> Stashed changes
                title="Clear entered observations"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Validation Errors Notice - GIGW Red Alert Box */}
        {validationError && (
<<<<<<< Updated upstream
          <div className="bg-[#FEF2F2] border border-[#DC2626] rounded-[2px] p-3 flex items-start gap-2.5 text-[#B91C1C] text-xs">
            <AlertCircle className="w-4 h-4 text-[#DC2626] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Validation Error:</strong>
=======
          <div className="bg-rose-50 border border-rose-300 rounded-[3px] p-3.5 flex items-start gap-2.5 text-rose-900 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-700 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-rose-800">Validation Error:</strong>
>>>>>>> Stashed changes
              <span>{validationError}</span>
            </div>
          </div>
        )}

        {/* Render child form inputs */}
        <div className="space-y-4">{children}</div>

        {/* Submit & Calculate Actions */}
<<<<<<< Updated upstream
        <div className="border-t border-slate-300 pt-3.5 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            Rules Engine: <span className="text-slate-900 font-bold">Deterministic OIML R-76 Tolerances</span>
=======
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Calculation Engine: <span className="text-slate-800 font-semibold">Deterministic OIML R-76 Rules</span>
>>>>>>> Stashed changes
          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={loading}
<<<<<<< Updated upstream
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-bold text-xs px-6 py-2 rounded-[2px] shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
=======
            className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-semibold text-xs px-5 py-2.5 rounded-[3px] shadow-xs border border-[#002244] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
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
=======
          className={`border rounded-lg p-5 sm:p-6 shadow-xs transition-all ${
            result.verdict === 'PASS'
              ? 'bg-emerald-50/80 border-emerald-300'
              : result.verdict === 'FAIL'
              ? 'bg-rose-50/80 border-rose-300'
              : 'bg-amber-50/80 border-amber-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              {result.verdict === 'PASS' ? (
                <div className="w-10 h-10 rounded-[3px] bg-emerald-600 flex items-center justify-center text-white shadow-xs">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              ) : result.verdict === 'FAIL' ? (
                <div className="w-10 h-10 rounded-[3px] bg-rose-600 flex items-center justify-center text-white shadow-xs">
                  <XCircle className="w-6 h-6" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-[3px] bg-amber-600 flex items-center justify-center text-white shadow-xs">
                  <AlertCircle className="w-6 h-6" />
>>>>>>> Stashed changes
                </div>
              )}

              <div>
<<<<<<< Updated upstream
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-700">
                  Legal Metrology Outcome
=======
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Test Verdict Outcome
>>>>>>> Stashed changes
                </div>
                <div
                  className={`text-xl font-extrabold tracking-tight ${
                    result.verdict === 'PASS'
<<<<<<< Updated upstream
                      ? 'text-[#15803D]'
                      : result.verdict === 'FAIL'
                      ? 'text-[#B91C1C]'
                      : 'text-[#C2410C]'
=======
                      ? 'text-emerald-800'
                      : result.verdict === 'FAIL'
                      ? 'text-rose-800'
                      : 'text-amber-800'
>>>>>>> Stashed changes
                  }`}
                >
                  {result.verdict}
                </div>
              </div>
            </div>

            {/* Allowed MPE Badge */}
            {result.appliedMPE !== undefined && result.appliedMPE !== null && (
<<<<<<< Updated upstream
              <div className="bg-white border border-slate-300 rounded-[2px] px-3.5 py-1.5 text-right shadow-xs">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Allowed Tolerance (MPE)</span>
                <span className="font-mono text-sm font-bold text-[#003366]">
=======
              <div className="bg-white border border-slate-300 rounded-[3px] px-4 py-2 text-right shadow-xs">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Allowed Tolerance (MPE)</span>
                <span className="font-mono text-sm font-bold text-slate-900">
>>>>>>> Stashed changes
                  ± {typeof result.appliedMPE === 'number' ? result.appliedMPE : JSON.stringify(result.appliedMPE)} g
                </span>
              </div>
            )}
          </div>

          {/* Explanation String */}
<<<<<<< Updated upstream
          <div className="mt-3.5 p-3 rounded-[2px] bg-white border border-slate-300 text-xs text-slate-800">
            <span className="text-[#003366] font-bold block text-xs mb-0.5">
              Evaluation Finding:
=======
          <div className="mt-4 p-3.5 rounded-[3px] bg-white border border-slate-300 text-xs text-slate-800">
            <span className="text-[#003366] font-bold block text-[11px] mb-1">
              Deterministic Rule Explanation:
>>>>>>> Stashed changes
            </span>
            {result.explanation || (result.verdict === 'PASS' ? 'Test observations satisfy OIML tolerance limits.' : 'Tolerance exceeded.')}
          </div>

          {/* Clean HTML Table for Calculated Intermediates & Limits (Replaced Raw JSON Dump) */}
          {result.calculations && (
<<<<<<< Updated upstream
            <div className="mt-3.5 pt-3 border-t border-slate-300/80">
              <span className="text-slate-700 text-xs font-bold block mb-1.5">
                Calculated Intermediates & Tolerances:
              </span>
              <div className="bg-[#F8F9FA] rounded-[2px] p-3 border border-slate-300 overflow-x-auto text-xs font-mono text-slate-900">
                <pre>{JSON.stringify(result.calculations, null, 2)}</pre>
              </div>
=======
            <div className="mt-4 pt-3 border-t border-slate-200">
              <span className="text-[#003366] text-xs font-bold block mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                <TableProperties className="w-4 h-4 text-[#003366]" />
                Calculated Intermediates &amp; Limits
              </span>
              <CalculationsTable calculations={result.calculations} />
>>>>>>> Stashed changes
            </div>
          )}
        </div>
      )}
    </div>
  );
}
