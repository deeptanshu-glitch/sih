import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function TiltTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'tilt');

  const defaultData = metadata.defaultObservations(instrument);
  const [tiltRatio, setTiltRatio] = useState(defaultData.tiltRatio);
  const [zeroIndicationLevel, setZeroIndicationLevel] = useState(defaultData.zeroIndicationLevel);
  const [zeroIndicationTilted, setZeroIndicationTilted] = useState(defaultData.zeroIndicationTilted);
  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [indicationLevel, setIndicationLevel] = useState(defaultData.indicationLevel);
  const [indicationTilted, setIndicationTilted] = useState(defaultData.indicationTilted);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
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
    if (onAutoFill) onAutoFill();
  };

  const handleReset = () => {
    const half = Math.round((instrument?.maxCapacity || 15000) * 0.5);
    setTiltRatio('50/1000');
    setZeroIndicationLevel(0);
    setZeroIndicationTilted(0);
    setTestLoad(half);
    setIndicationLevel(half);
    setIndicationTilted(half);
    setResult(null);
    setValidationError('');
    if (onClear) onClear();
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (zeroIndicationTilted === undefined || isNaN(zeroIndicationTilted)) {
      setValidationError('Please enter zero indication in tilted state.');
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
        tiltRatio,
        zeroIndicationLevel: Number(zeroIndicationLevel) || 0,
        zeroIndicationTilted: Number(zeroIndicationTilted),
        testLoad: testLoad !== undefined && testLoad !== null ? Number(testLoad) : null,
        indicationLevel: indicationLevel !== undefined && indicationLevel !== null ? Number(indicationLevel) : null,
        indicationTilted: indicationTilted !== undefined && indicationTilted !== null ? Number(indicationTilted) : null,
      };

      const res = await submitFn('tilt', payload);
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
      onAutoFill={handleLoadPreset}
      onClear={handleReset}
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700">
          <strong className="text-slate-900 block mb-1">Clause 3.9.1.1 Tilting Rule:</strong>
          Zero indication drift under prescribed inclination (50/1000) shall not exceed <span className="font-mono text-[#003366] font-bold">1.0 e</span> ({e}g), and weighing error at test load shall comply with MPE.
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Tilt Ratio (Inclination)
            </label>
            <select
              value={tiltRatio}
              onChange={(e) => setTiltRatio(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            >
              <option value="50/1000">50 / 1000 (Standard class III/IIII mobile)</option>
              <option value="20/1000">20 / 1000 (Class II instruments)</option>
              <option value="1000/1000">1000 / 1000 (Freely suspended)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Zero Indication Level (g)
            </label>
            <input
              type="number"
              step="any"
              value={zeroIndicationLevel}
              onChange={(e) => setZeroIndicationLevel(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Zero Indication Tilted (g)
            </label>
            <input
              type="number"
              step="any"
              value={zeroIndicationTilted}
              onChange={(e) => setZeroIndicationTilted(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Optional Test Load (g)
            </label>
            <input
              type="number"
              step="any"
              value={testLoad ?? ''}
              onChange={(e) => setTestLoad(e.target.value === '' ? null : parseFloat(e.target.value))}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Indication Level (g)
            </label>
            <input
              type="number"
              step="any"
              value={indicationLevel ?? ''}
              onChange={(e) => setIndicationLevel(e.target.value === '' ? null : parseFloat(e.target.value))}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Indication Tilted (g)
            </label>
            <input
              type="number"
              step="any"
              value={indicationTilted ?? ''}
              onChange={(e) => setIndicationTilted(e.target.value === '' ? null : parseFloat(e.target.value))}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        </div>

        {/* Live zero drift summary */}
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 flex items-center justify-between text-xs shadow-xs">
          <span className="text-slate-600 font-medium">Zero Drift Under Inclination:</span>
          <span className="font-mono text-sm font-bold text-[#003366]">
            {zeroDrift} g <span className="text-slate-500 text-xs font-normal">(Limit: &le; {e}g)</span>
          </span>
        </div>
      </div>
    </TestFormLayout>
  );
}
