import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TemperatureEffectZeroForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'temperature_effect_zero');

  const defaultData = metadata.defaultObservations(instrument);
  const [readings, setReadings] = useState(defaultData.readings);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const isClassI = (instrument?.accuracyClass || '').toUpperCase() === 'I';
  const allowedRate = isClassI ? e : Math.round((e / 5) * 100) / 100;

  const handleUpdateReading = (index, field, value) => {
    const updated = [...readings];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setReadings(updated);
  };

  const handleAddReading = () => {
    setReadings([...readings, { temperature: 30, zeroIndication: 0 }]);
  };

  const handleRemoveReading = (index) => {
    setReadings(readings.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setReadings(preset.readings);
    setValidationError('');
  };

  const handleReset = () => {
    setReadings([
      { temperature: 20, zeroIndication: 0 },
      { temperature: 40, zeroIndication: 0.2 },
      { temperature: -10, zeroIndication: -0.1 },
      { temperature: 5, zeroIndication: 0.05 },
      { temperature: 20, zeroIndication: 0.02 },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!readings || readings.length < 2) {
      setValidationError('At least two temperature observations are required.');
      return;
    }

    for (let i = 0; i < readings.length; i++) {
      const r = readings[i];
      if (r.temperature === undefined || isNaN(r.temperature)) {
        setValidationError(`Row #${i + 1}: Numerical temperature value required.`);
        return;
      }
      if (r.zeroIndication === undefined || isNaN(r.zeroIndication)) {
        setValidationError(`Row #${i + 1}: Zero indication is required.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        readings: readings.map((r) => ({
          temperature: Number(r.temperature),
          zeroIndication: Number(r.zeroIndication),
        })),
      };

      const res = await onSubmitTest('temperature_effect_zero', payload);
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
          <strong className="text-[#003366] block mb-1">Clause 3.9.2.3 Thermal Zero Stability Rule:</strong>
          The zero indication shall not vary by more than <span className="font-mono text-[#003366] font-bold">{allowedRate} g / °C</span> ({isClassI ? '1e per 1°C for Class I' : '1e per 5°C (0.2e / °C)'}).
        </div>

        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-24">Sequence</th>
                <th>Chamber Temp (°C)</th>
                <th>No-Load Zero Indication (g)</th>
                <th className="text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r, idx) => (
                <tr key={idx}>
                  <td className="font-mono text-slate-600 font-bold">Step #{idx + 1}</td>
                  <td>
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 3.9.2.3 Thermal Zero Stability Rule:</strong>
          The zero indication shall not vary by more than <span className="font-mono text-slate-900 font-bold">{allowedRate} g / °C</span> ({isClassI ? '1e per 1°C for Class I' : '1e per 5°C (0.2e / °C)'}).
        </div>

        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-slate-800 uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300 w-12 text-center">Step</th>
                <th className="p-2.5 border-r border-slate-300">Chamber Temp (°C)</th>
                <th className="p-2.5 border-r border-slate-300">No-Load Zero Indication (g)</th>
                <th className="p-2.5 text-center w-14">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {readings.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-2.5 border-r border-slate-300 font-mono text-slate-600 text-center font-bold">#{idx + 1}</td>
                  <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                    <input
                      type="number"
                      step="any"
                      value={r.temperature}
                      onChange={(e) => handleUpdateReading(idx, 'temperature', e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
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
                      value={r.zeroIndication}
                      onChange={(e) => handleUpdateReading(idx, 'zeroIndication', e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
<<<<<<< Updated upstream
                  <td className="text-center">
=======
                  <td className="p-2.5 text-center">
>>>>>>> Stashed changes
                    <button
                      type="button"
                      onClick={() => handleRemoveReading(idx)}
                      disabled={readings.length <= 2}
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
          onClick={handleAddReading}
<<<<<<< Updated upstream
          className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
=======
          className="inline-flex items-center gap-1.5 text-xs text-[#003366] bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[3px] border border-slate-300 font-semibold transition-colors cursor-pointer"
>>>>>>> Stashed changes
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Temperature Step</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
