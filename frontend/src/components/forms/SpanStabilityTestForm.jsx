import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function SpanStabilityTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'span_stability');

  const defaultData = metadata.defaultObservations(instrument);
  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [measurements, setMeasurements] = useState(defaultData.measurements);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const handleUpdateMeasurement = (index, field, value) => {
    const updated = [...measurements];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setMeasurements(updated);
  };

  const handleAddMeasurement = () => {
    const lastDay = measurements[measurements.length - 1]?.day || 0;
    setMeasurements([
      ...measurements,
      { day: lastDay + 7, zeroIndication: 0, indication: testLoad, deltaL: e / 2 },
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
  };

  const handleReset = () => {
    const load = Math.round(maxCap * 0.9);
    setTestLoad(load);
    setMeasurements([
      { day: 0, zeroIndication: 0, indication: load, deltaL: e / 2 },
      { day: 7, zeroIndication: 0, indication: load, deltaL: e / 2 },
      { day: 14, zeroIndication: 0, indication: load, deltaL: e / 2 },
      { day: 28, zeroIndication: 0, indication: load, deltaL: e / 2 },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (testLoad <= 0 || testLoad > maxCap * 1.05) {
      setValidationError(`Span test load (${testLoad}g) is invalid or exceeds Max.`);
      return;
    }
    if (!measurements || measurements.length < 2) {
      setValidationError('At least 2 span measurements across time are required.');
      return;
    }

    for (let i = 0; i < measurements.length; i++) {
      const m = measurements[i];
      if (m.day === undefined || isNaN(m.day) || m.day < 0) {
        setValidationError(`Row #${i + 1}: Day must be a non-negative number.`);
        return;
      }
      if (m.zeroIndication === undefined || isNaN(m.zeroIndication)) {
        setValidationError(`Row #${i + 1}: Zero indication is required.`);
        return;
      }
      if (m.indication === undefined || isNaN(m.indication)) {
        setValidationError(`Row #${i + 1}: Indication is required.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        testLoad: Number(testLoad),
        measurements: measurements.map((m) => ({
          day: Number(m.day),
          zeroIndication: Number(m.zeroIndication),
          indication: Number(m.indication),
          deltaL: m.deltaL !== null && m.deltaL !== undefined ? Number(m.deltaL) : null,
        })),
      };

      const res = await onSubmitTest('span_stability', payload);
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
          <strong className="text-[#003366] block mb-1">Clause 3.9.5 Span Stability (28-day evaluation):</strong>
          Errors shall remain within MPE and maximum span drift between any two measurements shall not exceed <span className="font-mono text-[#003366] font-bold">0.5 MPE</span>.
        </div>

        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#003366]">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 3.9.5 Span Stability (28-day evaluation):</strong>
          Errors shall remain within MPE and maximum span drift between any two measurements shall not exceed <span className="font-mono text-slate-900 font-bold">0.5 MPE</span>.
        </div>

        <div className="bg-white border border-slate-300 rounded-[3px] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#003366]">
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-xs text-slate-700 font-semibold">grams</span>
=======
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-xs text-slate-600 font-semibold">grams</span>
>>>>>>> Stashed changes
          </div>
        </div>

        {/* Measurements Table */}
<<<<<<< Updated upstream
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-24">Day</th>
                <th>Zero Indication (g)</th>
                <th>Load Indication (g)</th>
                <th>Turning Pt ΔL (g)</th>
                <th className="text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody>
              {measurements.map((m, idx) => (
                <tr key={idx}>
                  <td>
=======
        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-slate-800 uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300">Day</th>
                <th className="p-2.5 border-r border-slate-300">Zero Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Load Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Turning Pt ΔL (g)</th>
                <th className="p-2.5 text-center w-14">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {measurements.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                    <div className="flex items-center gap-1 font-mono">
                      <span className="text-slate-600 font-bold">Day</span>
                      <input
                        type="number"
                        step="any"
                        value={m.day}
                        onChange={(e) => handleUpdateMeasurement(idx, 'day', e.target.value)}
<<<<<<< Updated upstream
                        className="w-14 bg-white border border-slate-300 rounded-[2px] px-1.5 py-0.5 text-slate-900 text-xs text-center"
                      />
                    </div>
                  </td>
                  <td>
=======
                        className="w-14 bg-white border border-slate-300 rounded-[2px] px-1.5 py-0.5 text-slate-900 text-xs text-center font-mono focus:outline-none focus:border-[#003366]"
                      />
                    </div>
                  </td>
                  <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                    <input
                      type="number"
                      step="any"
                      value={m.zeroIndication}
                      onChange={(e) => handleUpdateMeasurement(idx, 'zeroIndication', e.target.value)}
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
                      value={m.indication}
                      onChange={(e) => handleUpdateMeasurement(idx, 'indication', e.target.value)}
<<<<<<< Updated upstream
                      className="w-28 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td>
=======
                      className="w-28 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                    <input
                      type="number"
                      step="any"
                      value={m.deltaL ?? ''}
                      onChange={(e) => handleUpdateMeasurement(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                      className="w-20 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      placeholder="0.5e"
                    />
                  </td>
<<<<<<< Updated upstream
                  <td className="text-center">
=======
                  <td className="p-2.5 text-center">
>>>>>>> Stashed changes
                    <button
                      type="button"
                      onClick={() => handleRemoveMeasurement(idx)}
                      disabled={measurements.length <= 2}
<<<<<<< Updated upstream
                      className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
=======
                      className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-20 cursor-pointer"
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
          onClick={handleAddMeasurement}
<<<<<<< Updated upstream
          className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
=======
          className="inline-flex items-center gap-1.5 text-xs text-[#003366] bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[3px] border border-slate-300 font-semibold transition-colors cursor-pointer"
>>>>>>> Stashed changes
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Measurement Point</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
