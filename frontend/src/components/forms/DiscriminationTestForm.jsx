import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function DiscriminationTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'discrimination');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [initialIndication, setInitialIndication] = useState(defaultData.initialIndication);
  const [extraLoad, setExtraLoad] = useState(defaultData.extraLoad);
  const [finalIndication, setFinalIndication] = useState(defaultData.finalIndication);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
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
  };

  const handleReset = () => {
    const half = Math.round(maxCap / 2);
    setLoad(half);
    setInitialIndication(half);
    setExtraLoad(Math.round(1.4 * d * 100) / 100);
    setFinalIndication(half + d);
    setResult(null);
    setValidationError('');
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

      const res = await onSubmitTest('discrimination', payload);
      setResult(res);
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
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-4">
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
          <strong className="text-[#003366] block mb-1">Clause 3.8.2.2 Rule (Digital Instruments):</strong>
          An extra load of <span className="font-mono text-[#003366] font-bold">1.4 d</span> ({Math.round(1.4 * d * 100) / 100}g) smoothly placed on the load receptor shall increase the initial indication by at least <span className="font-mono text-[#003366] font-bold">1.0 d</span> ({d}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 3.8.2.2 Rule (Digital Instruments):</strong>
          An extra load of <span className="font-mono text-slate-900 font-bold">1.4 d</span> ({Math.round(1.4 * d * 100) / 100}g) smoothly placed on the load receptor shall increase the initial indication by at least <span className="font-mono text-slate-900 font-bold">1.0 d</span> ({d}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Base Test Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Initial Indication (I₁)
            </label>
            <input
              type="number"
              step="any"
              value={initialIndication}
              onChange={(e) => setInitialIndication(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Extra Load (ΔL = 1.4d)
            </label>
            <input
              type="number"
              step="any"
              value={extraLoad}
              onChange={(e) => setExtraLoad(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Final Indication (I₂)
            </label>
            <input
              type="number"
              step="any"
              value={finalIndication}
              onChange={(e) => setFinalIndication(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>

        {/* Live Delta preview */}
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 flex items-center justify-between text-xs">
          <span className="text-slate-700 font-semibold">Observed Indication Increment (ΔI = I₂ - I₁):</span>
          <span className="font-mono text-sm font-bold text-[#003366]">{deltaI} g</span>
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-3.5 flex items-center justify-between text-xs">
          <span className="text-slate-600 font-medium">Observed Indication Increment (ΔI = I₂ - I₁):</span>
          <span className="font-mono text-sm font-bold text-slate-900">{deltaI} g</span>
>>>>>>> Stashed changes
        </div>
      </div>
    </TestFormLayout>
  );
}
