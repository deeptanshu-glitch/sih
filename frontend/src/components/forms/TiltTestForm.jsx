import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TiltTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'tilt');

  const defaultData = metadata.defaultObservations(instrument);
  const [tiltRatio, setTiltRatio] = useState(defaultData.tiltRatio || '50/1000');
  const [zeroIndicationLevel, setZeroIndicationLevel] = useState(defaultData.zeroIndicationLevel ?? 0);
  const [zeroIndicationTilted, setZeroIndicationTilted] = useState(defaultData.zeroIndicationTilted ?? 0);
  const [testLoad, setTestLoad] = useState(defaultData.testLoad ?? null);
  const [indicationLevel, setIndicationLevel] = useState(defaultData.indicationLevel ?? null);
  const [indicationTilted, setIndicationTilted] = useState(defaultData.indicationTilted ?? null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTiltRatio(preset.tiltRatio);
    setZeroIndicationLevel(preset.zeroIndicationLevel);
    setZeroIndicationTilted(preset.zeroIndicationTilted);
    setTestLoad(preset.testLoad);
    setIndicationLevel(preset.indicationLevel);
    setIndicationTilted(preset.indicationTilted);
    setValidationError('');
  };

  const handleReset = () => {
    setTiltRatio('50/1000');
    setZeroIndicationLevel(0);
    setZeroIndicationTilted(0.2);
    setTestLoad(null);
    setIndicationLevel(null);
    setIndicationTilted(null);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (zeroIndicationLevel === undefined || isNaN(zeroIndicationLevel)) {
      setValidationError('Zero indication level is required.');
      return;
    }
    if (zeroIndicationTilted === undefined || isNaN(zeroIndicationTilted)) {
      setValidationError('Zero indication tilted is required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        tiltRatio,
        zeroIndicationLevel: Number(zeroIndicationLevel),
        zeroIndicationTilted: Number(zeroIndicationTilted),
        testLoad: testLoad !== null && testLoad !== undefined ? Number(testLoad) : null,
        indicationLevel: indicationLevel !== null && indicationLevel !== undefined ? Number(indicationLevel) : null,
        indicationTilted: indicationTilted !== null && indicationTilted !== undefined ? Number(indicationTilted) : null,
      };

      const res = await onSubmitTest('tilt', payload);
      setResult(res);
    } catch (err) {
      setValidationError(err.message || 'Calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  const zeroDrift = Math.round(Math.abs(Number(zeroIndicationTilted) - Number(zeroIndicationLevel)) * 1e4) / 1e4;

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
          <strong className="text-[#003366] block mb-1">Clause 3.9.1.1 Tilting Rule:</strong>
          Zero indication drift under prescribed inclination (50/1000) shall not exceed <span className="font-mono text-[#003366] font-bold">1.0 e</span> ({e}g), and weighing error at test load shall comply with MPE.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 3.9.1.1 Tilting Rule:</strong>
          Zero indication drift under prescribed inclination (50/1000) shall not exceed <span className="font-mono text-slate-900 font-bold">1.0 e</span> ({e}g), and weighing error at test load shall comply with MPE.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Tilt Ratio (Inclination)
            </label>
            <select
              value={tiltRatio}
              onChange={(e) => setTiltRatio(e.target.value)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            >
              <option value="50/1000">50 / 1000 (Standard class III/IIII mobile)</option>
              <option value="20/1000">20 / 1000 (Class II instruments)</option>
              <option value="1000/1000">1000 / 1000 (Freely suspended)</option>
            </select>
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Zero Indication Level (g)
            </label>
            <input
              type="number"
              step="any"
              value={zeroIndicationLevel}
              onChange={(e) => setZeroIndicationLevel(parseFloat(e.target.value) || 0)}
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
              Zero Indication Tilted (g)
            </label>
            <input
              type="number"
              step="any"
              value={zeroIndicationTilted}
              onChange={(e) => setZeroIndicationTilted(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>

<<<<<<< Updated upstream
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
>>>>>>> Stashed changes
              Optional Test Load (g)
            </label>
            <input
              type="number"
              step="any"
              value={testLoad ?? ''}
              onChange={(e) => setTestLoad(e.target.value === '' ? null : parseFloat(e.target.value))}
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
              Indication Level (g)
            </label>
            <input
              type="number"
              step="any"
              value={indicationLevel ?? ''}
              onChange={(e) => setIndicationLevel(e.target.value === '' ? null : parseFloat(e.target.value))}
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
              Indication Tilted (g)
            </label>
            <input
              type="number"
              step="any"
              value={indicationTilted ?? ''}
              onChange={(e) => setIndicationTilted(e.target.value === '' ? null : parseFloat(e.target.value))}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>

        {/* Live zero drift summary */}
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 flex items-center justify-between text-xs">
          <span className="text-slate-700 font-semibold">Zero Drift Under Inclination:</span>
          <span className="font-mono text-sm font-bold text-[#003366]">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-3.5 flex items-center justify-between text-xs">
          <span className="text-slate-600 font-medium">Zero Drift Under Inclination:</span>
          <span className="font-mono text-sm font-bold text-slate-900">
>>>>>>> Stashed changes
            {zeroDrift} g <span className="text-slate-500 text-xs font-normal">(Limit: &le; {e}g)</span>
          </span>
        </div>
      </div>
    </TestFormLayout>
  );
}
