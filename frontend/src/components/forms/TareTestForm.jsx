import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TareTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'tare');

  const defaultData = metadata.defaultObservations(instrument);
  const [tareLoad, setTareLoad] = useState(defaultData.tareLoad);
  const [netLoad, setNetLoad] = useState(defaultData.netLoad);
  const [netIndication, setNetIndication] = useState(defaultData.netIndication);
  const [deltaL, setDeltaL] = useState(defaultData.deltaL);
  const [zeroAfterTare, setZeroAfterTare] = useState(defaultData.zeroAfterTare ?? 0);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTareLoad(preset.tareLoad);
    setNetLoad(preset.netLoad);
    setNetIndication(preset.netIndication);
    setDeltaL(preset.deltaL);
    setZeroAfterTare(preset.zeroAfterTare || 0);
    setValidationError('');
  };

  const handleReset = () => {
    const tare = Math.round(maxCap * 0.3);
    const net = Math.round(maxCap * 0.5);
    setTareLoad(tare);
    setNetLoad(net);
    setNetIndication(net);
    setDeltaL(e / 2);
    setZeroAfterTare(0);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (tareLoad < 0 || tareLoad > maxCap) {
      setValidationError(`Tare load (${tareLoad}g) cannot exceed Max.`);
      return;
    }
    if (netLoad <= 0 || netLoad + tareLoad > maxCap * 1.05) {
      setValidationError('Net load + tare load exceeds instrument gross capacity.');
      return;
    }
    if (netIndication === undefined || isNaN(netIndication)) {
      setValidationError('Net indication is required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tareLoad: Number(tareLoad),
        netLoad: Number(netLoad),
        netIndication: Number(netIndication),
        deltaL: Number(deltaL),
        zeroAfterTare: Number(zeroAfterTare),
      };

      const res = await onSubmitTest('tare', payload);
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
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
>>>>>>> Stashed changes
          <strong className="text-[#003366] block mb-1">Clause 4.6 Rule:</strong>
          Weighing performance with tare device shall meet MPE for the applied net load, and zero return after tare unloading shall not exceed 0.25e.
        </div>

<<<<<<< Updated upstream
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Tare Load (T in grams)
            </label>
            <input
              type="number"
              step="any"
              value={tareLoad}
              onChange={(e) => setTareLoad(parseFloat(e.target.value) || 0)}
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
              Net Test Load (L_net in grams)
            </label>
            <input
              type="number"
              step="any"
              value={netLoad}
              onChange={(e) => setNetLoad(parseFloat(e.target.value) || 0)}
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
              Net Indication (I_net in grams)
            </label>
            <input
              type="number"
              step="any"
              value={netIndication}
              onChange={(e) => setNetIndication(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>

<<<<<<< Updated upstream
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
>>>>>>> Stashed changes
              Turning Point Load (ΔL)
            </label>
            <input
              type="number"
              step="any"
              value={deltaL}
              onChange={(e) => setDeltaL(parseFloat(e.target.value) || 0)}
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
            <label className="block text-xs font-bold text-slate-700 mb-1">
>>>>>>> Stashed changes
              Zero Return After Tare Removal (g)
            </label>
            <input
              type="number"
              step="any"
<<<<<<< Updated upstream
              value={zeroReturnAfterTare}
              onChange={(e) => setZeroReturnAfterTare(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              value={zeroAfterTare}
              onChange={(e) => setZeroAfterTare(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
