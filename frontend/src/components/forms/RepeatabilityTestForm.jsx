import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function RepeatabilityTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'repeatability');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [readings, setReadings] = useState(defaultData.readings);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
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
  };

  const handleReset = () => {
    const half = Math.round(maxCap / 2);
    setLoad(half);
    setReadings([half, half, half]);
    setResult(null);
    setValidationError('');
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

      const res = await onSubmitTest('repeatability', payload);
      setResult(res);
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
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-5">
        {/* Test Load Input */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-200">
              Constant Test Load (L)
            </label>
            <p className="text-[11px] text-slate-500">
              Typically conducted at 0.5 Max and near Max (Clause 3.6.1).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-right font-mono text-white text-sm focus:outline-none focus:border-indigo-500"
              required
            />
            <span className="text-xs text-slate-400 font-medium">grams</span>
          </div>
        </div>

        {/* Readings Input Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-200">
              Repeated Weighing Readings ({readings.length} recorded)
            </label>
            <span className="text-[11px] text-slate-400">
              Min 2 readings required (3 recommended)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {readings.map((reading, idx) => (
              <div
                key={idx}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-mono text-slate-400">
                  #{idx + 1}
                </span>
                <input
                  type="number"
                  step="any"
                  value={reading}
                  onChange={(e) => handleUpdateReading(idx, e.target.value)}
                  className="w-28 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-right font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveReading(idx)}
                  disabled={readings.length <= 2}
                  className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
            <span>Add Additional Reading</span>
          </button>
        </div>

        {/* Live Spread Summary */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <span className="text-slate-500 block text-[10px]">Min Reading</span>
            <strong className="font-mono text-slate-300">{minVal} g</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Max Reading</span>
            <strong className="font-mono text-slate-300">{maxVal} g</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">Difference Spread (Δ)</span>
            <strong className="font-mono text-cyan-300">{spread} g</strong>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
