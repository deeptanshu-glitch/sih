import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function DiscriminationTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'discrimination');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [initialIndication, setInitialIndication] = useState(defaultData.initialIndication);
  const [extraLoad, setExtraLoad] = useState(defaultData.extraLoad);
  const [finalIndication, setFinalIndication] = useState(defaultData.finalIndication);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const d = instrument?.scaleInterval || 5;
  const maxCap = instrument?.maxCapacity || 15000;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setLoad(preset.load);
    setInitialIndication(preset.initialIndication);
    setExtraLoad(preset.extraLoad);
    setFinalIndication(preset.finalIndication);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    const half = Math.round(maxCap / 2);
    setLoad(half);
    setInitialIndication(half);
    setExtraLoad(Math.round(1.4 * d * 100) / 100);
    setFinalIndication(half + d);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (load === undefined || isNaN(load) || load <= 0) {
      setValidationError('Please enter a valid positive test load.');
      return;
    }
    if (load > maxCap) {
      setValidationError(`Test load (${load}g) cannot exceed Max (${maxCap}g).`);
      return;
    }
    if (initialIndication === undefined || isNaN(initialIndication)) {
      setValidationError('Please enter initial indication I1.');
      return;
    }
    if (extraLoad === undefined || isNaN(extraLoad) || extraLoad <= 0) {
      setValidationError('Please enter positive extra load (e.g. 1.4d).');
      return;
    }
    if (finalIndication === undefined || isNaN(finalIndication)) {
      setValidationError('Please enter final indication I2.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        load: Number(load),
        initialIndication: Number(initialIndication),
        extraLoad: Number(extraLoad),
        finalIndication: Number(finalIndication),
      };

      const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
      if (typeof submitFn === 'function') {
        const res = await submitFn('discrimination', payload);
        setResult(res);
      }
    } catch (err) {
      setValidationError(err.message || 'Calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  const deltaI = Math.round((Number(finalIndication) - Number(initialIndication)) * 1e4) / 1e4;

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
          <strong className="text-slate-900 block mb-1">Clause 3.8.2.2 Rule (Digital Instruments):</strong>
          An extra load of <span className="font-mono text-[#003366] font-bold">1.4 d</span> ({Math.round(1.4 * d * 100) / 100}g) smoothly placed on the load receptor shall increase the initial indication by at least <span className="font-mono text-[#003366] font-bold">1.0 d</span> ({d}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Base Test Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Initial Indication (I₁)
            </label>
            <input
              type="number"
              step="any"
              value={initialIndication}
              onChange={(e) => setInitialIndication(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Extra Load (ΔL = 1.4d)
            </label>
            <input
              type="number"
              step="any"
              value={extraLoad}
              onChange={(e) => setExtraLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Final Indication (I₂)
            </label>
            <input
              type="number"
              step="any"
              value={finalIndication}
              onChange={(e) => setFinalIndication(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        </div>

        {/* Live Delta preview */}
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center justify-between text-xs shadow-xs">
          <span className="text-slate-600 font-medium">Observed Indication Increment (ΔI = I₂ - I₁):</span>
          <span className="font-mono text-base font-bold text-[#003366]">{deltaI} g</span>
        </div>
      </div>
    </TestFormLayout>
  );
}
