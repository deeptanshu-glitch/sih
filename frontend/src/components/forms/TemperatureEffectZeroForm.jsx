import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TemperatureEffectZeroForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'temperature_effect_zero');

  const defaultData = metadata.defaultObservations(instrument);
  const [readings, setReadings] = useState(defaultData.readings);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const isClassI = instrument?.accuracyClass === 'I';
  const allowedRate = isClassI ? e : Math.round(0.2 * e * 100) / 100;

  const handleUpdateReading = (index, field, value) => {
    const updated = [...readings];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setReadings(updated);
  };

  const handleAddReading = () => {
    const lastTemp = readings.length > 0 ? readings[readings.length - 1].temperature : 20;
    setReadings([...readings, { temperature: lastTemp + 10, zeroIndication: 0 }]);
  };

  const handleRemoveReading = (index) => {
    setReadings(readings.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setReadings(preset.readings);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    setReadings([
      { temperature: 20, zeroIndication: 0 },
      { temperature: 40, zeroIndication: 0.1 },
      { temperature: -10, zeroIndication: 0.15 },
    ]);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!Array.isArray(readings) || readings.length < 2) {
      setValidationError('Requires at least 2 temperature/zero readings in sequence.');
      return;
    }

    for (let i = 0; i < readings.length; i++) {
      const r = readings[i];
      if (r.temperature === undefined || isNaN(r.temperature)) {
        setValidationError(`Row #${i + 1} requires a valid numeric temperature.`);
        return;
      }
      if (r.zeroIndication === undefined || isNaN(r.zeroIndication)) {
        setValidationError(`Row #${i + 1} requires a valid numeric zero indication.`);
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
        readings: readings.map((r) => ({
          temperature: Number(r.temperature),
          zeroIndication: Number(r.zeroIndication),
        })),
      };

      const res = await submitFn('temperature_effect_zero', payload);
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
          <strong className="text-slate-900 block mb-1">Clause 3.9.2.3 Thermal Zero Stability Rule:</strong>
          The zero indication shall not vary by more than <span className="font-mono text-[#003366] font-bold">{allowedRate} g / °C</span> ({isClassI ? '1e per 1°C for Class I' : '1e per 5°C (0.2e / °C)'}).
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3">Sequence</th>
                <th className="p-3">Chamber Temp (°C)</th>
                <th className="p-3">No-Load Zero Indication (g)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {readings.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-mono text-slate-500">Step #{idx + 1}</td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={r.temperature}
                      onChange={(e) => handleUpdateReading(idx, 'temperature', e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={r.zeroIndication}
                      onChange={(e) => handleUpdateReading(idx, 'zeroIndication', e.target.value)}
                      className="w-28 bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveReading(idx)}
                      disabled={readings.length <= 2}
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
          onClick={handleAddReading}
          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white hover:bg-slate-50 px-3 py-1.5 rounded-md border border-slate-300 shadow-xs transition-colors font-medium"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Temperature Step</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
