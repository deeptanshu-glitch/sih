import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function ZeroSettingTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'zero_setting');

  const defaultData = metadata.defaultObservations(instrument);
  const [zeroSettingType, setZeroSettingType] = useState(defaultData.zeroSettingType || 'semi_automatic');
  const [inputMode, setInputMode] = useState('turning_point');
  const [indication, setIndication] = useState(defaultData.indication ?? 0);
  const [deltaL, setDeltaL] = useState(defaultData.deltaL ?? 2.5);
  const [zeroError, setZeroError] = useState(defaultData.zeroError ?? 0);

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
    setZeroError(preset.zeroError || 0);
    setValidationError('');
  };

  const handleReset = () => {
    setZeroSettingType('semi_automatic');
    setInputMode('turning_point');
    setIndication(0);
    setDeltaL(e / 2);
    setZeroError(0);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (inputMode === 'turning_point') {
      if (indication === undefined || isNaN(indication)) {
        setValidationError('Indication at zero load is required.');
        return;
      }
      if (deltaL === undefined || isNaN(deltaL) || deltaL < 0 || deltaL > e) {
        setValidationError(`Turning point ΔL must be between 0 and e (${e}g).`);
        return;
      }
    } else {
      if (zeroError === undefined || isNaN(zeroError)) {
        setValidationError('Direct zero error reading is required.');
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        zeroSettingType,
        ...(inputMode === 'turning_point'
          ? { indication: Number(indication), deltaL: Number(deltaL) }
          : { zeroError: Number(zeroError) }),
      };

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
      <div className="space-y-4">
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
          <strong className="text-[#003366] block mb-1">Clause 4.5.2 Rule:</strong>
          The effect of the zero-setting device deviation shall not exceed <span className="font-mono text-[#003366] font-bold">0.25 e</span> ({zeroLimit}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 text-xs text-slate-700">
          <strong className="text-[#003366] block mb-1">Clause 4.5.2 Rule:</strong>
          The effect of the zero-setting device deviation shall not exceed <span className="font-mono text-slate-900 font-bold">0.25 e</span> ({zeroLimit}g).
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white border border-slate-300 rounded-[3px] p-4 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Zero-Setting Device Type
            </label>
            <select
              value={zeroSettingType}
              onChange={(e) => setZeroSettingType(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            >
              <option value="semi_automatic">Semi-Automatic (Pushbutton zero)</option>
              <option value="automatic">Automatic Zero-Tracking</option>
              <option value="initial">Initial Zero-Setting Device</option>
              <option value="non_automatic">Non-Automatic (Manual knob/switch)</option>
            </select>
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
              Data Entry Mode
            </label>
            <div className="flex rounded-[2px] bg-slate-200 p-0.5 border border-slate-300">
              <button
                type="button"
                onClick={() => setInputMode('turning_point')}
                className={`flex-1 text-xs py-1 rounded-[2px] font-bold transition-colors ${
                  inputMode === 'turning_point' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
              Data Entry Mode
            </label>
            <div className="flex rounded-[2px] bg-slate-100 p-0.5 border border-slate-300">
              <button
                type="button"
                onClick={() => setInputMode('turning_point')}
                className={`flex-1 text-xs py-1 rounded-[2px] font-semibold transition-colors cursor-pointer ${
                  inputMode === 'turning_point' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
>>>>>>> Stashed changes
                }`}
              >
                Turning Point (I + ΔL)
              </button>
              <button
                type="button"
                onClick={() => setInputMode('direct_error')}
<<<<<<< Updated upstream
                className={`flex-1 text-xs py-1 rounded-[2px] font-bold transition-colors ${
                  inputMode === 'direct_error' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
=======
                className={`flex-1 text-xs py-1 rounded-[2px] font-semibold transition-colors cursor-pointer ${
                  inputMode === 'direct_error' ? 'bg-[#003366] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
>>>>>>> Stashed changes
                }`}
              >
                Direct Deviation (E₀)
              </button>
            </div>
          </div>
        </div>

        {inputMode === 'turning_point' ? (
<<<<<<< Updated upstream
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
            <div>
              <label className="block font-bold text-[#003366] mb-1">
=======
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
>>>>>>> Stashed changes
                No-Load Indication (I)
              </label>
              <input
                type="number"
                step="any"
                value={indication}
                onChange={(e) => setIndication(parseFloat(e.target.value) || 0)}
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
              <span className="text-[10px] text-slate-500 mt-1 block">Nominal 0.5e = {e / 2}g</span>
            </div>
          </div>
        ) : (
<<<<<<< Updated upstream
          <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
            <label className="block font-bold text-[#003366] mb-1">
=======
          <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
>>>>>>> Stashed changes
              Residual Zero Error (E₀ in grams)
            </label>
            <input
              type="number"
              step="any"
              value={zeroError}
              onChange={(e) => setZeroError(parseFloat(e.target.value) || 0)}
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
