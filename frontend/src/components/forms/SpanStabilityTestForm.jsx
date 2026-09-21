import React, { useState } from 'react';
import { Plus, Trash2, Calendar } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function SpanStabilityTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'span_stability');

  const defaultData = metadata.defaultObservations(instrument);
  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [measurements, setMeasurements] = useState(defaultData.measurements);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleUpdateMeasurement = (index, field, value) => {
    const updated = [...measurements];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setMeasurements(updated);
  };

  const handleAddMeasurement = () => {
    const lastDay = measurements.length > 0 ? measurements[measurements.length - 1].day : 0;
    setMeasurements([
      ...measurements,
      { day: lastDay + 7, indication: testLoad, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
    ]);
  };

  const handleRemoveMeasurement = (index) => {
    setMeasurements(measurements.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTestLoad(preset.testLoad);
    setMeasurements(preset.measurements);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    const load = Math.round(maxCap * 0.8);
    setTestLoad(load);
    setMeasurements([
      { day: 0, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
      { day: 7, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
      { day: 14, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
      { day: 28, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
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

    if (!Array.isArray(measurements) || measurements.length < 2) {
      setValidationError('Span stability test requires at least 2 measurements across days (Clause 3.9.5).');
      return;
    }

    for (let i = 0; i < measurements.length; i++) {
      const m = measurements[i];
      if (m.indication === undefined || isNaN(m.indication)) {
        setValidationError(`Measurement #${i + 1} requires a valid numeric indication.`);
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
        measurements: measurements.map((m) => ({
          day: Number(m.day),
          indication: Number(m.indication),
          deltaL: m.deltaL !== null && m.deltaL !== undefined ? Number(m.deltaL) : null,
          zeroIndication: Number(m.zeroIndication) || 0,
          zeroDeltaL: m.zeroDeltaL !== null && m.zeroDeltaL !== undefined ? Number(m.zeroDeltaL) : null,
        })),
      };

      const res = await submitFn('span_stability', payload);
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
      <div className="space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700">
          <strong className="text-slate-900 block mb-1">Clause 3.9.5 Span Stability (28-day evaluation):</strong>
          Errors shall remain within MPE and maximum span drift between any two measurements shall not exceed <span className="font-mono text-[#003366] font-bold">0.5 MPE</span>.
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-800">
              Reference Test Load (Near Max)
            </label>
            <p className="text-[11px] text-slate-600">Standard test load applied at each measurement interval</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={testLoad}
              onChange={(e) => setTestLoad(parseFloat(e.target.value) || 0)}
              className="w-32 bg-white border border-slate-300 rounded-md px-3 py-1.5 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
            <span className="text-xs text-slate-600 font-medium">grams</span>
          </div>
        </div>

        {/* Measurements Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3">Day</th>
                <th className="p-3">Zero Indication (g)</th>
                <th className="p-3">Load Indication (g)</th>
                <th className="p-3">Turning Pt ΔL (g)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {measurements.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-1 font-mono">
                      <span className="text-slate-600 font-medium">Day</span>
                      <input
                        type="number"
                        step="any"
                        value={m.day}
                        onChange={(e) => handleUpdateMeasurement(idx, 'day', e.target.value)}
                        className="w-14 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-slate-900 text-xs text-center focus:outline-none focus:border-[#003366]"
                      />
                    </div>
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={m.zeroIndication}
                      onChange={(e) => handleUpdateMeasurement(idx, 'zeroIndication', e.target.value)}
                      className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={m.indication}
                      onChange={(e) => handleUpdateMeasurement(idx, 'indication', e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={m.deltaL ?? ''}
                      onChange={(e) => handleUpdateMeasurement(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                      className="w-20 bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      placeholder="0.5e"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveMeasurement(idx)}
                      disabled={measurements.length <= 2}
                      className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20 transition-colors"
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
          onClick={handleAddMeasurement}
          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-md border border-slate-300 shadow-xs transition-colors font-medium"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Measurement Point</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
