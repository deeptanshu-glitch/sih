import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function CreepTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'creep');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [readings, setReadings] = useState(defaultData.readings);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;

  const handleUpdateReading = (index, value) => {
    const updated = [...readings];
    updated[index] = { ...updated[index], indication: parseFloat(value) || 0 };
    setReadings(updated);
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setLoad(preset.load);
    setReadings(preset.readings);
    setValidationError('');
  };

  const handleReset = () => {
    const nearMax = Math.round(maxCap * 0.9);
    setLoad(nearMax);
    setReadings([
      { timeMinutes: 0.5, indication: nearMax },
      { timeMinutes: 15, indication: nearMax },
      { timeMinutes: 30, indication: nearMax },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (load === undefined || isNaN(load) || load <= 0) {
      setValidationError('Please enter a valid positive test load near Max.');
      return;
    }
    if (load > maxCap) {
      setValidationError(`Test load (${load}g) cannot exceed Max (${maxCap}g).`);
      return;
    }
    if (!Array.isArray(readings) || readings.length < 2) {
      setValidationError('Creep test requires at least 2 time checkpoints (Clause 3.9.4.1).');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        load: Number(load),
        readings: readings.map((r) => ({
          timeMinutes: Number(r.timeMinutes),
          indication: Number(r.indication),
        })),
      };

      const res = await onSubmitTest('creep', payload);
      setResult(res);
    } catch (err) {
      setValidationError(err.message || 'Calculation failed.');
    } finally {
      setLoading(false);
    }
  };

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
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-300">
          <strong className="text-white block mb-1">Clause 3.9.4.1 Creep Criteria:</strong>
          Total creep drift over 30 minutes shall not exceed <span className="font-mono text-cyan-300 font-bold">0.5 MPE</span>, and creep between 15 min and 30 min shall not exceed <span className="font-mono text-cyan-300 font-bold">0.2 MPE</span>.
        </div>

        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-200">
              Static Test Load (Close to Max)
            </label>
            <p className="text-[11px] text-slate-500">Normally between 0.9 Max and 1.0 Max</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-right font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <span className="text-xs text-slate-400 font-medium">grams</span>
          </div>
        </div>

        {/* Checkpoint Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {readings.map((r, idx) => (
            <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-300">
                  {r.timeMinutes === 0.5 ? 'T = 0.5 min (Initial)' : `T = ${r.timeMinutes} min`}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Step #{idx + 1}</span>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Observed Indication (g)</label>
                <input
                  type="number"
                  step="any"
                  value={r.indication}
                  onChange={(e) => handleUpdateReading(idx, e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </TestFormLayout>
  );
}
