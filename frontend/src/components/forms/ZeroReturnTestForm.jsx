import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ZeroReturnTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'zero_return');

  const defaultData = metadata.defaultObservations(instrument);
  const [initialZero, setInitialZero] = useState(defaultData.initialZero);
  const [finalZero, setFinalZero] = useState(defaultData.finalZero);
  const [residualDeviation, setResidualDeviation] = useState(defaultData.residualDeviation);
  const [entryMode, setEntryMode] = useState('readings'); // 'readings' or 'deviation'

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const zeroReturnLimit = Math.round(0.5 * e * 100) / 100;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setInitialZero(preset.initialZero);
    setFinalZero(preset.finalZero);
    setResidualDeviation(preset.residualDeviation);
    setValidationError('');
  };

  const handleReset = () => {
    setInitialZero(0);
    setFinalZero(0);
    setResidualDeviation(0);
    setResult(null);
    setValidationError('');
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

    setLoading(true);
    try {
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
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-300">
          <strong className="text-white block mb-1">Clause 3.9.4.2 Zero Return Rule:</strong>
          Zero deviation before and immediately upon unloading after creep test shall not exceed <span className="font-mono text-cyan-300 font-bold">0.5 e</span> ({zeroReturnLimit}g).
        </div>

        <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800 max-w-sm">
          <button
            type="button"
            onClick={() => setEntryMode('readings')}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${
              entryMode === 'readings' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Initial & Final Zero (I₀, I_f)
          </button>
          <button
            type="button"
            onClick={() => setEntryMode('deviation')}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${
              entryMode === 'deviation' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Direct Deviation (ΔZ)
          </button>
        </div>

        {entryMode === 'readings' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/40 border border-slate-800 rounded-xl p-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Initial Zero Indication (I₀ in grams)
              </label>
              <input
                type="number"
                step="any"
                value={initialZero}
                onChange={(e) => setInitialZero(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Final Zero Indication After Unload (I_f in grams)
              </label>
              <input
                type="number"
                step="any"
                value={finalZero}
                onChange={(e) => setFinalZero(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        ) : (
          <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4">
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Residual Zero Deviation (g)
            </label>
            <input
              type="number"
              step="any"
              value={residualDeviation}
              onChange={(e) => setResidualDeviation(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </div>
    </TestFormLayout>
  );
}
