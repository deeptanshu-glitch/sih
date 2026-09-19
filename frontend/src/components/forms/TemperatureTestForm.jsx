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
      <div className="space-y-4">
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
          <strong className="text-[#003366] block mb-1">Clause 3.9.2.1 Static Temperature Sequence:</strong>
          Pattern approval verification at reference temperature (20°C), prescribed high limit (e.g. +40°C), and low limit (e.g. -10°C).
        </div>

        {/* Temperature Run Series */}
        <div className="space-y-3">
          {runs.map((run, rIdx) => (
            <div key={rIdx} className="bg-white border border-slate-300 rounded-[2px] p-4 space-y-3 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#FF9933]" />
                  <span className="text-xs font-bold text-[#003366]">
                    Chamber Temperature Step #{rIdx + 1}:
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="any"
                      value={run.temperature}
                      onChange={(e) => handleUpdateRunTemp(rIdx, e.target.value)}
                      className="w-20 bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-0.5 font-mono text-slate-900 text-xs font-bold text-center"
                    />
                    <span className="text-xs text-slate-600 font-bold">°C</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveRun(rIdx)}
                  disabled={runs.length <= 1}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 disabled:opacity-20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Step</span>
                </button>
              </div>

              {/* Points in Run */}
              <div className="overflow-x-auto">
                <table className="gov-table">
                  <thead>
                    <tr>
                      <th className="w-12 text-center">Point</th>
                      <th>Load L (g)</th>
                      <th>Indication I (g)</th>
                      <th>Turning Pt ΔL (g)</th>
                      <th className="text-center w-16">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.points.map((pt, pIdx) => (
                      <tr key={pIdx}>
                        <td className="text-center font-mono text-slate-600 font-bold">#{pIdx + 1}</td>
                        <td>
                          <input
                            type="number"
                            step="any"
                            value={pt.load}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'load', e.target.value)}
                            className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="any"
                            value={pt.indication}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'indication', e.target.value)}
                            className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="any"
                            value={pt.deltaL ?? ''}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'deltaL', e.target.value)}
                            className="w-20 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                            placeholder="0.5e"
                          />
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            onClick={() => handleRemovePointFromRun(rIdx, pIdx)}
                            disabled={run.points.length <= 1}
                            className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
                className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-[2px] border border-slate-300 font-semibold"
              >
                <Plus className="w-3 h-3 text-[#003366]" />
                <span>Add Point to {run.temperature}°C Step</span>
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddRun}
          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add New Temperature Step (e.g. -10°C, 40°C)</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
