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
      <div className="space-y-4">
        {/* Test Load Input */}
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#003366]">
              Constant Test Load (L)
            </label>
            <p className="text-[11px] text-slate-600">
              Typically conducted at 0.5 Max and near Max as per Clause 3.6.1.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
              required
            />
            <span className="text-xs text-slate-700 font-semibold">grams</span>
          </div>
        </div>

        {/* Readings Input Grid */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[#003366] uppercase">
              Repeated Weighing Readings ({readings.length} recorded)
            </label>
            <span className="text-[11px] text-slate-500">
              Min 2 readings required (3 recommended)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {readings.map((reading, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-300 rounded-[2px] p-2.5 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-mono font-bold text-slate-600">
                  #{idx + 1}
                </span>
                <input
                  type="number"
                  step="any"
                  value={reading}
                  onChange={(e) => handleUpdateReading(idx, e.target.value)}
                  className="w-28 bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2.5 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveReading(idx)}
                  disabled={readings.length <= 2}
                  className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#003366]" />
            <span>Add Additional Reading</span>
          </button>
        </div>

        {/* Live Spread Summary */}
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Min Reading</span>
            <strong className="font-mono text-slate-900">{minVal} g</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Max Reading</span>
            <strong className="font-mono text-slate-900">{maxVal} g</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Difference Spread (Δ)</span>
            <strong className="font-mono text-[#003366]">{spread} g</strong>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
