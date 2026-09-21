import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TareTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'tare');

  const defaultData = metadata.defaultObservations(instrument);
  const [tareLoad, setTareLoad] = useState(defaultData.tareLoad);
  const [netLoad, setNetLoad] = useState(defaultData.netLoad);
  const [netIndication, setNetIndication] = useState(defaultData.netIndication);
  const [deltaL, setDeltaL] = useState(defaultData.deltaL);
  const [zeroReturnAfterTare, setZeroReturnAfterTare] = useState(defaultData.zeroReturnAfterTare);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTareLoad(preset.tareLoad);
    setNetLoad(preset.netLoad);
    setNetIndication(preset.netIndication);
    setDeltaL(preset.deltaL);
    setZeroReturnAfterTare(preset.zeroReturnAfterTare);
    setValidationError('');
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    const t = Math.round(maxCap * 0.2);
    const n = Math.round(maxCap * 0.4);
    setTareLoad(t);
    setNetLoad(n);
    setNetIndication(n);
    setDeltaL(e / 2);
    setZeroReturnAfterTare(0);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (tareLoad === undefined || isNaN(tareLoad) || tareLoad <= 0) {
      setValidationError('Please enter a valid positive tare load.');
      return;
    }
    if (netLoad === undefined || isNaN(netLoad) || netLoad <= 0) {
      setValidationError('Please enter a valid positive net test load.');
      return;
    }
    if (tareLoad + netLoad > maxCap * 1.05) {
      setValidationError(`Total gross load (Tare + Net = ${tareLoad + netLoad}g) exceeds Max Capacity (${maxCap}g).`);
      return;
    }
    if (netIndication === undefined || isNaN(netIndication)) {
      setValidationError('Please enter net indication reading.');
      return;
    }

    const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
    if (!submitFn || typeof submitFn !== 'function') {
      setValidationError('Submit handler is not configured.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tareLoad: Number(tareLoad),
        netLoad: Number(netLoad),
        netIndication: Number(netIndication),
        deltaL: deltaL !== null && deltaL !== undefined ? Number(deltaL) : null,
        zeroReturnAfterTare: zeroReturnAfterTare !== null && zeroReturnAfterTare !== undefined ? Number(zeroReturnAfterTare) : null,
      };

      const res = await submitFn('tare', payload);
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
          <strong className="text-slate-900 block mb-1">Clause 4.6 Rule:</strong>
          Weighing performance with tare device shall meet MPE for the applied net load, and zero return after tare unloading shall not exceed 0.25e.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Tare Load (T in grams)
            </label>
            <input
              type="number"
              step="any"
              value={tareLoad}
              onChange={(e) => setTareLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Net Test Load (L_net in grams)
            </label>
            <input
              type="number"
              step="any"
              value={netLoad}
              onChange={(e) => setNetLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Net Indication (I_net in grams)
            </label>
            <input
              type="number"
              step="any"
              value={netIndication}
              onChange={(e) => setNetIndication(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Turning Point Load (ΔL)
            </label>
            <input
              type="number"
              step="any"
              value={deltaL}
              onChange={(e) => setDeltaL(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Zero Return After Tare Removal (g)
            </label>
            <input
              type="number"
              step="any"
              value={zeroReturnAfterTare}
              onChange={(e) => setZeroReturnAfterTare(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Limit: &le; 0.25e ({Math.round(0.25 * e * 100) / 100}g)</span>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
