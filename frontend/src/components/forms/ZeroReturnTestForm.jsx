import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ZeroReturnTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'zero_return');

  const defaultData = metadata.defaultObservations(instrument);
  const [initialZero, setInitialZero] = useState(defaultData.initialZero);
  const [finalZero, setFinalZero] = useState(defaultData.finalZero);
  const [residualDeviation, setResidualDeviation] = useState(defaultData.residualDeviation);
  const [entryMode, setEntryMode] = useState('readings'); // 'readings' or 'deviation'

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const zeroReturnLimit = Math.round(0.5 * e * 100) / 100;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setInitialZero(preset.initialZero);
    setFinalZero(preset.finalZero);
    setResidualDeviation(preset.residualDeviation);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    setInitialZero(0);
    setFinalZero(0);
    setResidualDeviation(0);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    let payload = {};
    if (entryMode === 'deviation') {
      if (residualDeviation === undefined || isNaN(residualDeviation)) {
        setValidationError('Please enter residual deviation value.');
        return;
      }
      payload.residualDeviation = Number(residualDeviation);
    } else {
      if (initialZero === undefined || isNaN(initialZero) || finalZero === undefined || isNaN(finalZero)) {
        setValidationError('Please enter both initial and final zero readings.');
        return;
      }
      payload.initialZero = Number(initialZero);
      payload.finalZero = Number(finalZero);
    }

    const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
    if (!submitFn || typeof submitFn !== 'function') {
      setValidationError('Submit handler is not configured.');
      return;
    }

    setLoading(true);
    try {
      const res = await submitFn('zero_return', payload);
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
          <strong className="text-slate-900 block mb-1">Clause 3.9.4.2 Zero Return Rule:</strong>
          Zero deviation before and immediately upon unloading after creep test shall not exceed <span className="font-mono text-[#003366] font-bold">0.5 e</span> ({zeroReturnLimit}g).
        </div>

        <div className="flex rounded-lg bg-slate-200 p-1 border border-slate-300 max-w-sm">
          <button
            type="button"
            onClick={() => setEntryMode('readings')}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${
              entryMode === 'readings' ? 'bg-[#003366] text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Initial & Final Zero (I₀, I_f)
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('deviation')}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${
              entryMode === 'deviation' ? 'bg-[#003366] text-white shadow' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Direct Deviation (ΔZ)
          </button>
        </div>

        {entryMode === 'readings' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Initial Zero Indication (I₀ in grams)
              </label>
              <input
                type="number"
                step="any"
                value={initialZero}
                onChange={(e) => setInitialZero(parseFloat(e.target.value) || 0)}
                className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Final Zero Indication After Unload (I_f in grams)
              </label>
              <input
                type="number"
                step="any"
                value={finalZero}
                onChange={(e) => setFinalZero(parseFloat(e.target.value) || 0)}
                className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              />
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Residual Zero Deviation (g)
            </label>
            <input
              type="number"
              step="any"
              value={residualDeviation}
              onChange={(e) => setResidualDeviation(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        )}
      </div>
    </TestFormLayout>
  );
}
