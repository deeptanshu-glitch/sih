import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ZeroReturnTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'zero_return');

  const defaultData = metadata.defaultObservations(instrument);
  const [entryMode, setEntryMode] = useState('readings');
  const [initialZero, setInitialZero] = useState(defaultData.initialZero ?? 0);
  const [finalZero, setFinalZero] = useState(defaultData.finalZero ?? 0);
  const [residualDeviation, setResidualDeviation] = useState(defaultData.residualDeviation ?? 0);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const zeroReturnLimit = Math.round(0.5 * e * 100) / 100;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setInitialZero(preset.initialZero ?? 0);
    setFinalZero(preset.finalZero ?? 0);
    setResidualDeviation(preset.residualDeviation ?? 0);
    setValidationError('');
  };

  const handleReset = () => {
    setEntryMode('readings');
    setInitialZero(0);
    setFinalZero(0);
    setResidualDeviation(0);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (entryMode === 'readings') {
      if (initialZero === undefined || isNaN(initialZero)) {
        setValidationError('Initial zero reading is required.');
        return;
      }
      if (finalZero === undefined || isNaN(finalZero)) {
        setValidationError('Final zero reading after unloading is required.');
        return;
      }
    } else {
      if (residualDeviation === undefined || isNaN(residualDeviation)) {
        setValidationError('Residual zero deviation is required.');
        return;
      }
    }

    setLoading(true);
    try {
      const payload =
        entryMode === 'readings'
          ? { initialZero: Number(initialZero), finalZero: Number(finalZero) }
          : { residualDeviation: Number(residualDeviation) };

      const res = await onSubmitTest('zero_return', payload);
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
          <strong className="text-[#003366] block mb-1">Clause 3.9.4.2 Zero Return Rule:</strong>
          Zero deviation before and immediately upon unloading after creep test shall not exceed <span className="font-mono text-[#003366] font-bold">0.5 e</span> ({zeroReturnLimit}g).
        </div>

        <div className="flex rounded-[2px] bg-slate-200 p-0.5 border border-slate-300 max-w-sm">
          <button
            type="button"
            onClick={() => setEntryMode('readings')}
            className={`flex-1 text-xs py-1 rounded-[2px] font-bold transition-colors ${
              entryMode === 'readings' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 3.9.4.2 Zero Return Rule:</strong>
          Zero deviation before and immediately upon unloading after creep test shall not exceed <span className="font-mono text-slate-900 font-bold">0.5 e</span> ({zeroReturnLimit}g).
        </div>

        <div className="flex rounded-[2px] bg-slate-100 p-0.5 border border-slate-300 max-w-sm">
          <button
            type="button"
            onClick={() => setEntryMode('readings')}
            className={`flex-1 text-xs py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer ${
              entryMode === 'readings' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
>>>>>>> Stashed changes
            }`}
          >
            Initial &amp; Final Zero (I₀, I_f)
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('deviation')}
<<<<<<< Updated upstream
            className={`flex-1 text-xs py-1 rounded-[2px] font-bold transition-colors ${
              entryMode === 'deviation' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
=======
            className={`flex-1 text-xs py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer ${
              entryMode === 'deviation' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
>>>>>>> Stashed changes
            }`}
          >
            Direct Deviation (ΔZ)
          </button>
        </div>

        {entryMode === 'readings' ? (
<<<<<<< Updated upstream
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
            <div>
              <label className="block font-bold text-[#003366] mb-1">
=======
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
            <div>
              <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
                Initial Zero Indication (I₀ in grams)
              </label>
              <input
                type="number"
                step="any"
                value={initialZero}
                onChange={(e) => setInitialZero(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
                className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#003366] mb-1">
=======
                className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
                Final Zero Indication After Unload (I_f in grams)
              </label>
              <input
                type="number"
                step="any"
                value={finalZero}
                onChange={(e) => setFinalZero(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
                className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
                className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
              />
            </div>
          </div>
        ) : (
<<<<<<< Updated upstream
          <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
            <label className="block font-bold text-[#003366] mb-1">
=======
          <div className="bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Residual Zero Deviation (g)
            </label>
            <input
              type="number"
              step="any"
              value={residualDeviation}
              onChange={(e) => setResidualDeviation(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        )}
      </div>
    </TestFormLayout>
  );
}
