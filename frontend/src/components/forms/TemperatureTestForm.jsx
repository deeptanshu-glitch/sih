import React, { useState } from 'react';
import { Plus, Trash2, Thermometer } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TemperatureTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'temperature');

  const defaultData = metadata.defaultObservations(instrument);
  const [runs, setRuns] = useState(defaultData.runs);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleUpdateRunTemp = (runIdx, val) => {
    const updated = [...runs];
    updated[runIdx] = { ...updated[runIdx], temperature: parseFloat(val) || 0 };
    setRuns(updated);
  };

  const handleAddPointToRun = (runIdx) => {
    const updated = [...runs];
    updated[runIdx].points.push({ load: maxCap / 2, indication: maxCap / 2, deltaL: e / 2 });
    setRuns(updated);
  };

  const handleRemovePointFromRun = (runIdx, ptIdx) => {
    const updated = [...runs];
    updated[runIdx].points = updated[runIdx].points.filter((_, i) => i !== ptIdx);
    setRuns(updated);
  };

  const handleUpdatePoint = (runIdx, ptIdx, field, val) => {
    const updated = [...runs];
    updated[runIdx].points[ptIdx] = {
      ...updated[runIdx].points[ptIdx],
      [field]: parseFloat(val) || 0,
    };
    setRuns(updated);
  };

  const handleAddRun = () => {
    setRuns([
      ...runs,
      {
        temperature: 20,
        points: [
          { load: 0, indication: 0, deltaL: e / 2 },
          { load: maxCap, indication: maxCap, deltaL: e / 2 },
        ],
      },
    ]);
  };

  const handleRemoveRun = (runIdx) => {
    setRuns(runs.filter((_, i) => i !== runIdx));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setRuns(preset.runs);
    setValidationError('');
  };

  const handleReset = () => {
    setRuns([
      {
        temperature: 20,
        points: [
          { load: 0, indication: 0, deltaL: e / 2 },
          { load: maxCap, indication: maxCap, deltaL: e / 2 },
        ],
      },
      {
        temperature: 40,
        points: [
          { load: 0, indication: 0, deltaL: e / 2 },
          { load: maxCap, indication: maxCap, deltaL: e / 2 },
        ],
      },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!Array.isArray(runs) || runs.length === 0) {
      setValidationError('Please configure at least one temperature test run.');
      return;
    }

    for (let i = 0; i < runs.length; i++) {
      const run = runs[i];
      if (run.temperature === undefined || isNaN(run.temperature)) {
        setValidationError(`Run #${i + 1} requires a valid numeric temperature in °C.`);
        return;
      }
      if (!Array.isArray(run.points) || run.points.length === 0) {
        setValidationError(`Run #${i + 1} (${run.temperature}°C) must have at least one test point.`);
        return;
      }
      for (let j = 0; j < run.points.length; j++) {
        const pt = run.points[j];
        if (pt.load > maxCap * 1.05) {
          setValidationError(`Run #${i + 1}, Point #${j + 1}: Load exceeds Max Capacity.`);
          return;
        }
      }
    }

    setLoading(true);
    try {
      const payload = {
        runs: runs.map((r) => ({
          temperature: Number(r.temperature),
          points: r.points.map((p) => ({
            load: Number(p.load),
            indication: Number(p.indication),
            deltaL: p.deltaL !== undefined && p.deltaL !== null ? Number(p.deltaL) : null,
          })),
        })),
      };

      const res = await onSubmitTest('temperature', payload);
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
      <div className="space-y-6">
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-300">
          <strong className="text-white block mb-1">Clause 3.9.2.1 Static Temperature Sequence:</strong>
          Pattern approval verification at reference temperature (20°C), prescribed high limit (e.g. +40°C), and low limit (e.g. -10°C).
        </div>

        {/* Temperature Run Series */}
        <div className="space-y-4">
          {runs.map((run, rIdx) => (
            <div key={rIdx} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 shadow-inner">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Chamber Temperature Step #{rIdx + 1}:
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="any"
                      value={run.temperature}
                      onChange={(e) => handleUpdateRunTemp(rIdx, e.target.value)}
                      className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-0.5 font-mono text-white text-xs font-bold text-center"
                    />
                    <span className="text-xs text-slate-400">°C</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveRun(rIdx)}
                  disabled={runs.length <= 1}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-400 disabled:opacity-20"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Temperature Step</span>
                </button>
              </div>

              {/* Points in Run */}
              <div className="overflow-x-auto rounded-lg border border-slate-800/80">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-2.5">Point</th>
                      <th className="p-2.5">Load L (g)</th>
                      <th className="p-2.5">Indication I (g)</th>
                      <th className="p-2.5">Turning Pt ΔL (g)</th>
                      <th className="p-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                    {run.points.map((pt, pIdx) => (
                      <tr key={pIdx}>
                        <td className="p-2.5 font-mono text-slate-500">#{pIdx + 1}</td>
                        <td className="p-2.5">
                          <input
                            type="number"
                            step="any"
                            value={pt.load}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'load', e.target.value)}
                            className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="number"
                            step="any"
                            value={pt.indication}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'indication', e.target.value)}
                            className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                          />
                        </td>
                        <td className="p-2.5">
                          <input
                            type="number"
                            step="any"
                            value={pt.deltaL ?? ''}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'deltaL', e.target.value)}
                            className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                            placeholder="0.5e"
                          />
                        </td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemovePointFromRun(rIdx, pIdx)}
                            disabled={run.points.length <= 1}
                            className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-20"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={() => handleAddPointToRun(rIdx)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-300 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded border border-slate-700"
              >
                <Plus className="w-3 h-3 text-indigo-400" />
                <span>Add Load Point to {run.temperature}°C Step</span>
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddRun}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>Add New Temperature Step (e.g. -10°C, 40°C)</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
