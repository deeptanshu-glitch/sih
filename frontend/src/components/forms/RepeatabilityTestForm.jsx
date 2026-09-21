import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function RepeatabilityTestForm({
  instrument,
  evaluationId,
  operator,
  onSubmitTest,
  onCalculate,
  persistedResult,
  savedResult,
  onAutoFill,
  onClear,
}) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'repeatability');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [readings, setReadings] = useState(defaultData.readings);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;

  const handleAddReading = () => {
    setReadings([...readings, load]);
  };

  const handleRemoveReading = (idx) => {
    setReadings(readings.filter((_, i) => i !== idx));
  };

  const handleUpdateReading = (idx, val) => {
    const updated = [...readings];
    updated[idx] = parseFloat(val) || 0;
    setReadings(updated);
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setLoad(preset.load);
    setReadings(preset.readings);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    const half = Math.round(maxCap / 2);
    setLoad(half);
    setReadings([half, half, half]);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (load === undefined || isNaN(load) || load <= 0) {
      setValidationError('Please enter a valid positive test load.');
      return;
    }

    if (load > maxCap) {
      setValidationError(`Test load (${load}g) cannot exceed maximum capacity (${maxCap}g).`);
      return;
    }

    if (!Array.isArray(readings) || readings.length < 2) {
      setValidationError('Repeatability test requires at least 2 repeated weighing readings (Clause 3.6.1).');
      return;
    }

    for (let i = 0; i < readings.length; i++) {
      const r = readings[i];
      if (r === undefined || isNaN(r) || r < 0) {
        setValidationError(`Reading #${i + 1} must be a valid non-negative number.`);
        return;
      }
      if (r > maxCap * 1.1) {
        setValidationError(`Reading #${i + 1} (${r}g) exceeds maximum scale capacity.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        load: Number(load),
        readings: readings.map(Number),
      };

      const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
      if (typeof submitFn === 'function') {
        const res = await submitFn('repeatability', payload);
        setResult(res);
      }
    } catch (err) {
      setValidationError(err.message || 'Calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  const minVal = readings.length > 0 ? Math.min(...readings) : 0;
  const maxVal = readings.length > 0 ? Math.max(...readings) : 0;
  const spread = Math.round((maxVal - minVal) * 1e4) / 1e4;

  return (
    <TestFormLayout
      testMetadata={metadata}
      instrument={instrument}
      onSubmit={handleSubmit}
      onLoadPreset={handleLoadPreset}
      onReset={handleReset}
      onAutoFill={handleLoadPreset}
      onClear={handleReset}
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-5">
        {/* Test Load Input */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-800">
              Constant Test Load (L)
            </label>
            <p className="text-[11px] text-slate-600">
              Typically conducted at 0.5 Max and near Max (Clause 3.6.1).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-white border border-slate-300 rounded-md px-3 py-1.5 text-right font-mono text-slate-900 text-sm focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              required
            />
            <span className="text-xs text-slate-600 font-medium">grams</span>
          </div>
        </div>

        {/* Readings Input Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-800">
              Repeated Weighing Readings ({readings.length} recorded)
            </label>
            <span className="text-[11px] text-slate-600">
              Min 2 readings required (3 recommended)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {readings.map((reading, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2 shadow-xs"
              >
                <span className="text-xs font-mono font-medium text-slate-600">
                  #{idx + 1}
                </span>
                <input
                  type="number"
                  step="any"
                  value={reading}
                  onChange={(e) => handleUpdateReading(idx, e.target.value)}
                  className="w-28 bg-white border border-slate-300 rounded-md px-2.5 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveReading(idx)}
                  disabled={readings.length <= 2}
                  className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-md border border-slate-300 shadow-xs transition-colors font-medium"
          >
            <Plus className="w-3.5 h-3.5 text-[#003366]" />
            <span>Add Additional Reading</span>
          </button>
        </div>

        {/* Live Spread Summary */}
        {(() => {
          const eVal = instrument?.verificationScaleInterval || 5;
          const LVal = Number(load) || 1;
          const m = Math.abs(LVal) / eVal;
          let mpeVal = 1.0 * eVal;
          const accClass = instrument?.accuracyClass || 'III';
          if (accClass === 'I' || accClass === 'Class I') {
            mpeVal = m <= 50000 ? 0.5 * eVal : m <= 200000 ? 1.0 * eVal : 1.5 * eVal;
          } else if (accClass === 'II' || accClass === 'Class II') {
            mpeVal = m <= 5000 ? 0.5 * eVal : m <= 20000 ? 1.0 * eVal : 1.5 * eVal;
          } else if (accClass === 'IIII' || accClass === 'Class IIII') {
            mpeVal = m <= 50 ? 0.5 * eVal : m <= 200 ? 1.0 * eVal : 1.5 * eVal;
          } else {
            mpeVal = m <= 500 ? 0.5 * eVal : m <= 2000 ? 1.0 * eVal : 1.5 * eVal;
          }

          const ratio = mpeVal > 0 ? spread / mpeVal : 0;

          return (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <span className="text-slate-600 block text-[10px]">Min Reading</span>
                  <strong className="font-mono text-slate-800">{minVal} g</strong>
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px]">Max Reading</span>
                  <strong className="font-mono text-slate-800">{maxVal} g</strong>
                </div>
                <div>
                  <span className="text-slate-600 block text-[10px]">Difference Spread (Δ)</span>
                  <strong className="font-mono text-[#003366]">{spread} g</strong>
                </div>
              </div>

              {spread > 0 && (
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 font-medium">Allowed Repeatability Limit: ≤ {mpeVal} g</span>
                  {spread > mpeVal ? (
                    <span className="text-[10px] font-bold text-rose-800 bg-rose-50 border border-rose-300 px-2 py-0.5 rounded">
                      Exceeds Allowed Spread ({spread}g &gt; {mpeVal}g)
                    </span>
                  ) : ratio >= 0.75 ? (
                    <span className="text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
                      ⚠️ Early Warning: Approaching Limit ({Math.round(ratio * 100)}% of MPE)
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Optimal Repeatability (≤ {mpeVal}g)
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </TestFormLayout>
  );
}
