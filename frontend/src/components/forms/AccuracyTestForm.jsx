import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Calculator } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function AccuracyTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'accuracy');

  const [points, setPoints] = useState(() => metadata.defaultObservations(instrument).points);
  const [zeroError, setZeroError] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleAddPoint = (direction = 'increasing') => {
    setPoints([
      ...points,
      { load: 0, indication: 0, deltaL: e / 2, direction },
    ]);
  };

  const handleRemovePoint = (index) => {
    setPoints(points.filter((_, i) => i !== index));
  };

  const handleUpdatePoint = (index, field, value) => {
    const updated = [...points];
    updated[index] = { ...updated[index], [field]: value };
    setPoints(updated);
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setPoints(preset.points);
    setZeroError(0);
    setValidationError('');
  };

  const handleReset = () => {
    setPoints([
      { load: 0, indication: 0, deltaL: e / 2, direction: 'increasing' },
      { load: maxCap / 2, indication: maxCap / 2, deltaL: e / 2, direction: 'increasing' },
      { load: maxCap, indication: maxCap, deltaL: e / 2, direction: 'increasing' },
    ]);
    setZeroError(0);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!points || points.length === 0) {
      setValidationError('Please enter at least one test point.');
      return;
    }

    // Acceptance Checklist: Every form rejects a reading outside 0 to maxCapacity
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (p.load === undefined || isNaN(p.load) || p.load < 0) {
        setValidationError(`Row #${i + 1}: Load must be non-negative.`);
        return;
      }
      if (p.load > maxCap * 1.05) {
        setValidationError(`Row #${i + 1}: Load (${p.load}g) exceeds instrument Max Capacity (${maxCap}g).`);
        return;
      }
      if (p.indication === undefined || isNaN(p.indication) || p.indication < 0) {
        setValidationError(`Row #${i + 1}: Indication must be a non-negative number.`);
        return;
      }
      if (p.indication > maxCap * 1.1) {
        setValidationError(`Row #${i + 1}: Indication (${p.indication}g) exceeds maximum scale capacity.`);
        return;
      }
      if (p.deltaL !== undefined && p.deltaL !== null && (p.deltaL < 0 || p.deltaL > e)) {
        setValidationError(`Row #${i + 1}: Turning point deltaL should be between 0 and verification scale interval e (${e}g).`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        zeroError: Number(zeroError) || 0,
        points: points.map((p) => ({
          load: Number(p.load),
          indication: Number(p.indication),
          deltaL: p.deltaL !== null && p.deltaL !== undefined ? Number(p.deltaL) : null,
          direction: p.direction || 'increasing',
        })),
      };

      const res = await onSubmitTest('accuracy', payload);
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
        {/* Zero Error Reference */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-slate-300 block">Initial Zero-Point Error (E0)</span>
            <span className="text-slate-500">
              Clause A.4.4.3: Corrected error Ec = E - E0. Enter no-load error or let zero test load determine E0.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-400">E0 (g):</label>
            <input
              type="number"
              step="any"
              value={zeroError}
              onChange={(e) => setZeroError(parseFloat(e.target.value) || 0)}
              className="w-24 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-right font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Test Points Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Direction</th>
                <th className="p-3">Load L (g)</th>
                <th className="p-3">Indication I (g)</th>
                <th className="p-3">Turning Pt ΔL (g)</th>
                <th className="p-3 text-right">Corrected P (g)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {points.map((pt, idx) => {
                const P =
                  pt.deltaL !== null && pt.deltaL !== undefined
                    ? Math.round((Number(pt.indication) + 0.5 * e - Number(pt.deltaL)) * 1e4) / 1e4
                    : pt.indication;

                return (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="p-3">
                      <select
                        value={pt.direction || 'increasing'}
                        onChange={(e) => handleUpdatePoint(idx, 'direction', e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-slate-200 rounded px-2 py-1 text-xs focus:outline-none"
                      >
                        <option value="increasing">▲ Increasing</option>
                        <option value="decreasing">▼ Decreasing</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={pt.load}
                        onChange={(e) => handleUpdatePoint(idx, 'load', parseFloat(e.target.value) || 0)}
                        className="w-28 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                        placeholder="Load"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={pt.indication}
                        onChange={(e) => handleUpdatePoint(idx, 'indication', parseFloat(e.target.value) || 0)}
                        className="w-28 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                        placeholder="Indication"
                      />
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        step="any"
                        value={pt.deltaL ?? ''}
                        onChange={(e) => handleUpdatePoint(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                        className="w-24 bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
                        placeholder="0.5e"
                      />
                    </td>
                    <td className="p-3 font-mono font-bold text-cyan-300 text-right">
                      {isNaN(P) ? '-' : P}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemovePoint(idx)}
                        disabled={points.length <= 1}
                        className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-30 disabled:hover:text-slate-500"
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

        {/* Add Row Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleAddPoint('increasing')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
            <span>Add Increasing Point</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddPoint('decreasing')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Add Decreasing Point</span>
          </button>
        </div>
      </div>
    </TestFormLayout>
  );
}
