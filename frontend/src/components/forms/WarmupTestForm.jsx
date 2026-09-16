import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function WarmupTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'warm_up');

  const defaultData = metadata.defaultObservations(instrument);
  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [checkpoints, setCheckpoints] = useState(defaultData.checkpoints);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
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

      const res = await onSubmitTest('warm_up', payload);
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
      <div className="space-y-5">
        {/* Test Load Setting */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-200">
              Warm-up Test Load (Near Max)
            </label>
            <p className="text-slate-500">
              Clause 3.9.1: Instrument is switched on after being disconnected for at least 8 hours.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={testLoad}
              onChange={(e) => setTestLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-right font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <span className="text-slate-400">grams</span>
          </div>
        </div>

        {/* Checkpoints Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Checkpoint Time</th>
                <th className="p-3">Zero Indication (g)</th>
                <th className="p-3">Load Indication (g)</th>
                <th className="p-3 text-right">Zero Drift vs Initial</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {checkpoints.map((cp, idx) => {
                const initialZero = checkpoints[0]?.zeroIndication || 0;
                const drift = Math.round(Math.abs(cp.zeroIndication - initialZero) * 1e4) / 1e4;

                return (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="p-3">
                      <div className="flex items-center gap-1.5 font-mono">
                        <input
                          type="number"
                          step="any"
                          value={cp.timeMinutes}
                          onChange={(e) => handleUpdateCheckpoint(idx, 'timeMinutes', e.target.value)}
                          className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white text-xs"
                        />
                        <span className="text-slate-400">min</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={cp.zeroIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'zeroIndication', e.target.value)}
                        className="w-28 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={cp.loadIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'loadIndication', e.target.value)}
                        className="w-28 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none"
                      />
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-cyan-300">
                      {drift} g <span className="text-[10px] text-slate-500 font-normal">(Limit: {Math.round(0.25 * e * 100) / 100}g)</span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveCheckpoint(idx)}
                        disabled={checkpoints.length <= 2}
                        className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-20"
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
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>Add Time Checkpoint</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
