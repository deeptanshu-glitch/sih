import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-[#003366] block">Initial Zero-Point Error (E0)</span>
            <span className="text-slate-600 text-[11px]">
              Clause A.4.4.3: Corrected error Ec = E - E0. Enter no-load error or let zero test load determine E0.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-slate-700 font-semibold">E0 (g):</label>
            <input
              type="number"
              step="any"
              value={zeroError}
              onChange={(e) => setZeroError(parseFloat(e.target.value) || 0)}
              className="w-24 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
          </div>
        </div>

        {/* Test Points Table (Classic Data-dense GIGW HTML table) */}
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-10 text-center">#</th>
                <th>Direction</th>
                <th>Load L (g)</th>
                <th>Indication I (g)</th>
                <th>Turning Pt ΔL (g)</th>
                <th className="text-right">Corrected P (g)</th>
                <th className="text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody>
              {points.map((pt, idx) => {
                const P =
                  pt.deltaL !== null && pt.deltaL !== undefined
                    ? Math.round((Number(pt.indication) + 0.5 * e - Number(pt.deltaL)) * 1e4) / 1e4
                    : pt.indication;

                return (
                  <tr key={idx}>
                    <td className="text-center font-mono text-slate-600 font-bold">{idx + 1}</td>
                    <td>
                      <select
                        value={pt.direction || 'increasing'}
                        onChange={(e) => handleUpdatePoint(idx, 'direction', e.target.value)}
                        className="bg-white border border-slate-300 text-slate-800 rounded-[2px] px-2 py-1 text-xs focus:outline-none focus:border-[#003366]"
                      >
                        <option value="increasing">▲ Increasing</option>
                        <option value="decreasing">▼ Decreasing</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        value={pt.load}
                        onChange={(e) => handleUpdatePoint(idx, 'load', parseFloat(e.target.value) || 0)}
                        className="w-28 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                        placeholder="Load"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        value={pt.indication}
                        onChange={(e) => handleUpdatePoint(idx, 'indication', parseFloat(e.target.value) || 0)}
                        className="w-28 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                        placeholder="Indication"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        step="any"
                        value={pt.deltaL ?? ''}
                        onChange={(e) => handleUpdatePoint(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                        className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                        placeholder="0.5e"
                      />
                    </td>
                    <td className="font-mono font-bold text-[#003366] text-right">
                      {isNaN(P) ? '-' : P}
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        onClick={() => handleRemovePoint(idx)}
                        disabled={points.length <= 1}
                        className="p-1 text-slate-500 hover:text-red-600 disabled:opacity-30"
                        title="Remove row"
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
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#003366]" />
            <span>Add Increasing Point</span>
          </button>
          <button
            type="button"
            onClick={() => handleAddPoint('decreasing')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#003366]" />
            <span>Add Decreasing Point</span>
          </button>
        </div>
      </div>
    </TestFormLayout>
  );
}
