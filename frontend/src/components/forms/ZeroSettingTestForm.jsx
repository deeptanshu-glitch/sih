import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ZeroSettingTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'zero_setting');

  const defaultData = metadata.defaultObservations(instrument);
  const [zeroSettingType, setZeroSettingType] = useState(defaultData.zeroSettingType);
  const [indication, setIndication] = useState(defaultData.indication);
  const [deltaL, setDeltaL] = useState(defaultData.deltaL);
  const [zeroError, setZeroError] = useState(defaultData.zeroError);

  const [inputMode, setInputMode] = useState('turning_point'); // 'turning_point' or 'direct_error'
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const e = instrument?.verificationScaleInterval || 5;
  const zeroLimit = Math.round(0.25 * e * 100) / 100;

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setZeroSettingType(preset.zeroSettingType);
    setIndication(preset.indication);
    setDeltaL(preset.deltaL);
    setZeroError(preset.zeroError);
    setValidationError('');
  };

  const handleReset = () => {
    setZeroSettingType('semi_automatic');
    setIndication(0);
    setDeltaL(e / 2);
    setZeroError(0);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    let payload = { zeroSettingType };

    if (inputMode === 'direct_error') {
      if (zeroError === undefined || isNaN(zeroError)) {
        setValidationError('Please enter a numeric zero deviation error.');
        return;
      }
      payload.zeroError = Number(zeroError);
    } else {
      if (indication === undefined || isNaN(indication)) {
        setValidationError('Please enter no-load indication.');
        return;
      }
      if (deltaL === undefined || isNaN(deltaL) || deltaL < 0 || deltaL > e) {
        setValidationError(`Turning point deltaL must be between 0 and verification scale interval e (${e}g).`);
        return;
      }
      payload.indication = Number(indication);
      payload.deltaL = Number(deltaL);
    }

    setLoading(true);
    try {
      const res = await onSubmitTest('zero_setting', payload);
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
      <div className="space-y-5">
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-xs text-slate-300">
          <strong className="text-white block mb-1">Clause 4.5.2 Rule:</strong>
          The effect of the zero-setting device deviation shall not exceed <span className="font-mono text-cyan-300 font-bold">0.25 e</span> ({zeroLimit}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/40 border border-slate-800 rounded-xl p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Zero-Setting Device Type
            </label>
            <select
              value={zeroSettingType}
              onChange={(e) => setZeroSettingType(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="semi_automatic">Semi-Automatic (Pushbutton zero)</option>
              <option value="automatic">Automatic Zero-Tracking</option>
              <option value="initial">Initial Zero-Setting Device</option>
              <option value="non_automatic">Non-Automatic (Manual knob/switch)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Data Entry Mode
            </label>
            <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
              <button
                type="button"
                onClick={() => setInputMode('turning_point')}
                className={`flex-1 text-xs py-1 rounded-md font-medium transition-colors ${
                  inputMode === 'turning_point' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Turning Point (I + ΔL)
              </button>
              <button
                type="button"
                onClick={() => setInputMode('direct_error')}
                className={`flex-1 text-xs py-1 rounded-md font-medium transition-colors ${
                  inputMode === 'direct_error' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Direct Deviation (E₀)
              </button>
            </div>
          </div>
        </div>

        {inputMode === 'turning_point' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                No-Load Indication (I)
              </label>
              <input
                type="number"
                step="any"
                value={indication}
                onChange={(e) => setIndication(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Turning Point Load (ΔL)
              </label>
              <input
                type="number"
                step="any"
                value={deltaL}
                onChange={(e) => setDeltaL(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Nominal 0.5e = {e / 2}g</span>
            </div>
          </div>
        ) : (
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Residual Zero Error (E₀ in grams)
            </label>
            <input
              type="number"
              step="any"
              value={zeroError}
              onChange={(e) => setZeroError(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </div>
    </TestFormLayout>
  );
}
