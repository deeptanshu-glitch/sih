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
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
          <strong className="text-[#003366] block mb-1">Clause 3.9.4.1 Creep Criteria:</strong>
          Total creep drift over 30 minutes shall not exceed <span className="font-mono text-[#003366] font-bold">0.5 MPE</span>, and creep between 15 min and 30 min shall not exceed <span className="font-mono text-[#003366] font-bold">0.2 MPE</span>.
        </div>

        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#003366]">
              Static Test Load (Close to Max)
            </label>
            <p className="text-[11px] text-slate-600">Normally between 0.9 Max and 1.0 Max</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-xs text-slate-700 font-semibold">grams</span>
          </div>
        </div>

        {/* Checkpoint Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {readings.map((r, idx) => (
            <div key={idx} className="bg-white border border-slate-300 rounded-[2px] p-3.5 space-y-1.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#003366]">
                  {r.timeMinutes === 0.5 ? 'T = 0.5 min (Initial)' : `T = ${r.timeMinutes} min`}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Step #{idx + 1}</span>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Observed Indication (g)</label>
                <input
                  type="number"
                  step="any"
                  value={r.indication}
                  onChange={(e) => handleUpdateReading(idx, e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </TestFormLayout>
  );
}
