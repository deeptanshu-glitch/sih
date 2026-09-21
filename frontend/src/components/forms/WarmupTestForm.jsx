import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function WarmupTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'warm_up');

  const defaultData = metadata.defaultObservations(instrument);
  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [checkpoints, setCheckpoints] = useState(defaultData.checkpoints);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const maxCap = instrument?.maxCapacity || 15000;

  const handleUpdateCheckpoint = (index, field, value) => {
    const updated = [...checkpoints];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setCheckpoints(updated);
  };

  const handleAddCheckpoint = () => {
    const lastMin = checkpoints.length > 0 ? checkpoints[checkpoints.length - 1].timeMinutes : 0;
    setCheckpoints([
      ...checkpoints,
      { timeMinutes: lastMin + 15, zeroIndication: 0, loadIndication: testLoad },
    ]);
  };

  const handleRemoveCheckpoint = (index) => {
    setCheckpoints(checkpoints.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTestLoad(preset.testLoad);
    setCheckpoints(preset.checkpoints);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    setTestLoad(maxCap);
    setCheckpoints([
      { timeMinutes: 0, zeroIndication: 0, loadIndication: maxCap },
      { timeMinutes: 5, zeroIndication: 0, loadIndication: maxCap },
      { timeMinutes: 15, zeroIndication: 0, loadIndication: maxCap },
      { timeMinutes: 30, zeroIndication: 0, loadIndication: maxCap },
    ]);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (testLoad === undefined || isNaN(testLoad) || testLoad <= 0) {
      setValidationError('Please enter a valid positive test load.');
      return;
    }

    if (!Array.isArray(checkpoints) || checkpoints.length < 2) {
      setValidationError('Warm-up test requires at least 2 time checkpoints (Clause 3.9.1).');
      return;
    }

    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      if (cp.zeroIndication === undefined || isNaN(cp.zeroIndication)) {
        setValidationError(`Checkpoint #${i + 1} (${cp.timeMinutes}m) requires numeric zero indication.`);
        return;
      }
      if (cp.loadIndication > maxCap * 1.1) {
        setValidationError(`Checkpoint #${i + 1} load indication exceeds max scale capacity.`);
        return;
      }
    }

    const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
    if (!submitFn || typeof submitFn !== 'function') {
      setValidationError('Submit handler is not configured.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        testLoad: Number(testLoad),
        checkpoints: checkpoints.map((cp) => ({
          timeMinutes: Number(cp.timeMinutes),
          zeroIndication: Number(cp.zeroIndication),
          loadIndication: Number(cp.loadIndication),
        })),
      };

      const res = await submitFn('warm_up', payload);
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
      onAutoFill={handleLoadPreset}
      onClear={handleReset}
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-5">
        {/* Test Load Setting */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-800">
              Warm-up Test Load (Near Max)
            </label>
            <p className="text-slate-600">
              Clause 3.9.1: Instrument is switched on after being disconnected for at least 8 hours.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={testLoad}
              onChange={(e) => setTestLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-white border border-slate-300 rounded-md px-3 py-1.5 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
            <span className="text-slate-600 font-medium">grams</span>
          </div>
        </div>

        {/* Checkpoints Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3">Checkpoint Time</th>
                <th className="p-3">Zero Indication (g)</th>
                <th className="p-3">Load Indication (g)</th>
                <th className="p-3 text-right">Zero Drift vs Initial</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {checkpoints.map((cp, idx) => {
                const initialZero = checkpoints[0]?.zeroIndication || 0;
                const drift = Math.round(Math.abs(cp.zeroIndication - initialZero) * 1e4) / 1e4;

                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-1.5 font-mono">
                        <input
                          type="number"
                          step="any"
                          value={cp.timeMinutes}
                          onChange={(e) => handleUpdateCheckpoint(idx, 'timeMinutes', e.target.value)}
                          className="w-16 bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                        />
                        <span className="text-slate-600">min</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={cp.zeroIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'zeroIndication', e.target.value)}
                        className="w-28 bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={cp.loadIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'loadIndication', e.target.value)}
                        className="w-28 bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-[#003366]">
                      {drift} g <span className="text-[10px] text-slate-500 font-normal">(Limit: {Math.round(0.25 * e * 100) / 100}g)</span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveCheckpoint(idx)}
                        disabled={checkpoints.length <= 2}
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={handleAddCheckpoint}
          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-md border border-slate-300 shadow-xs transition-colors font-medium"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Time Checkpoint</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
