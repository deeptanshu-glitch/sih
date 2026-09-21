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

  const handleUpdateRunTemp = (runIndex, temp) => {
    const updated = [...runs];
    updated[runIndex] = { ...updated[runIndex], temperature: parseFloat(temp) || 0 };
    setRuns(updated);
  };

  const handleUpdatePoint = (runIndex, pointIndex, field, value) => {
    const updated = [...runs];
    const pts = [...updated[runIndex].points];
    pts[pointIndex] = { ...pts[pointIndex], [field]: parseFloat(value) || 0 };
    updated[runIndex] = { ...updated[runIndex], points: pts };
    setRuns(updated);
  };

  const handleAddPointToRun = (runIndex) => {
    const updated = [...runs];
    updated[runIndex].points.push({ load: maxCap, indication: maxCap, deltaL: e / 2 });
    setRuns(updated);
  };

  const handleRemovePointFromRun = (runIndex, pointIndex) => {
    const updated = [...runs];
    updated[runIndex].points = updated[runIndex].points.filter((_, i) => i !== pointIndex);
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

  const handleRemoveRun = (runIndex) => {
    setRuns(runs.filter((_, i) => i !== runIndex));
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
          { load: maxCap / 2, indication: maxCap / 2, deltaL: e / 2 },
          { load: maxCap, indication: maxCap, deltaL: e / 2 },
        ],
      },
      {
        temperature: 40,
        points: [
          { load: 0, indication: 0, deltaL: e / 2 },
          { load: maxCap / 2, indication: maxCap / 2, deltaL: e / 2 },
          { load: maxCap, indication: maxCap, deltaL: e / 2 },
        ],
      },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!runs || runs.length === 0) {
      setValidationError('At least one temperature evaluation sequence is required.');
      return;
    }

    for (let r = 0; r < runs.length; r++) {
      const run = runs[r];
      if (run.temperature === undefined || isNaN(run.temperature)) {
        setValidationError(`Temperature run #${r + 1} requires a valid numerical temperature.`);
        return;
      }
      if (!run.points || run.points.length === 0) {
        setValidationError(`Temperature run #${r + 1} (${run.temperature}°C) has no test points.`);
        return;
      }
      for (let p = 0; p < run.points.length; p++) {
        const pt = run.points[p];
        if (pt.load < 0 || pt.load > maxCap * 1.05) {
          setValidationError(`Run #${r + 1} point #${p + 1}: Load (${pt.load}g) exceeds capacity limits.`);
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
            deltaL: p.deltaL !== null && p.deltaL !== undefined ? Number(p.deltaL) : null,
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
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
>>>>>>> Stashed changes
          <strong className="text-[#003366] block mb-1">Clause 3.9.2.1 Static Temperature Sequence:</strong>
          Pattern approval verification at reference temperature (20°C), prescribed high limit (e.g. +40°C), and low limit (e.g. -10°C).
        </div>

        {/* Temperature Run Series */}
        <div className="space-y-3">
          {runs.map((run, rIdx) => (
<<<<<<< Updated upstream
            <div key={rIdx} className="bg-white border border-slate-300 rounded-[2px] p-4 space-y-3 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#FF9933]" />
=======
            <div key={rIdx} className="bg-white border border-slate-300 rounded-[3px] p-4 space-y-3 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#003366]" />
>>>>>>> Stashed changes
                  <span className="text-xs font-bold text-[#003366]">
                    Chamber Temperature Step #{rIdx + 1}:
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="any"
                      value={run.temperature}
                      onChange={(e) => handleUpdateRunTemp(rIdx, e.target.value)}
<<<<<<< Updated upstream
                      className="w-20 bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-0.5 font-mono text-slate-900 text-xs font-bold text-center"
                    />
                    <span className="text-xs text-slate-600 font-bold">°C</span>
=======
                      className="w-20 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 font-mono text-slate-900 text-xs font-bold text-center focus:outline-none focus:border-[#003366]"
                    />
                    <span className="text-xs text-slate-600 font-semibold">°C</span>
>>>>>>> Stashed changes
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveRun(rIdx)}
                  disabled={runs.length <= 1}
<<<<<<< Updated upstream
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
=======
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600 disabled:opacity-30 cursor-pointer font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Temperature Step</span>
                </button>
              </div>

              {/* Points in Run Table */}
              <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#EBF3FA] text-slate-800 uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
                    <tr>
                      <th className="p-2.5 border-r border-slate-300 w-12 text-center">Point</th>
                      <th className="p-2.5 border-r border-slate-300">Load L (g)</th>
                      <th className="p-2.5 border-r border-slate-300">Indication I (g)</th>
                      <th className="p-2.5 border-r border-slate-300">Turning Pt ΔL (g)</th>
                      <th className="p-2.5 text-center w-14">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {run.points.map((pt, pIdx) => (
                      <tr key={pIdx} className="hover:bg-slate-50">
                        <td className="p-2.5 border-r border-slate-300 font-mono text-slate-600 text-center font-bold">#{pIdx + 1}</td>
                        <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                          <input
                            type="number"
                            step="any"
                            value={pt.load}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'load', e.target.value)}
                            className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                          />
                        </td>
<<<<<<< Updated upstream
                        <td>
=======
                        <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                          <input
                            type="number"
                            step="any"
                            value={pt.indication}
                            onChange={(e) => handleUpdatePoint(rIdx, pIdx, 'indication', e.target.value)}
                            className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                          />
                        </td>
<<<<<<< Updated upstream
                        <td>
=======
                        <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
                            className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
=======
                            className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                            title="Delete Row"
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
                className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-[2px] border border-slate-300 font-semibold"
              >
                <Plus className="w-3 h-3 text-[#003366]" />
                <span>Add Point to {run.temperature}°C Step</span>
=======
                className="inline-flex items-center gap-1 text-[11px] text-[#003366] bg-white hover:bg-slate-100 px-2.5 py-1 rounded-[3px] border border-slate-300 font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#003366]" />
                <span>Add Load Point to {run.temperature}°C Step</span>
>>>>>>> Stashed changes
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAddRun}
<<<<<<< Updated upstream
          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add New Temperature Step (e.g. -10°C, 40°C)</span>
=======
          className="inline-flex items-center gap-1.5 text-xs text-[#003366] bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[3px] border border-slate-300 font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Chamber Temperature Step</span>
>>>>>>> Stashed changes
        </button>
      </div>
    </TestFormLayout>
  );
}
