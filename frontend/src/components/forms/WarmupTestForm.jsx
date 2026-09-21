import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function WarmupTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'warm_up');

  const defaultData = metadata.defaultObservations(instrument);
  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const [testLoad, setTestLoad] = useState(defaultData.testLoad);
  const [checkpoints, setCheckpoints] = useState(defaultData.checkpoints);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const handleUpdateCheckpoint = (index, field, value) => {
    const updated = [...checkpoints];
    updated[index] = { ...updated[index], [field]: parseFloat(value) || 0 };
    setCheckpoints(updated);
  };

  const handleAddCheckpoint = () => {
    const lastMin = checkpoints[checkpoints.length - 1]?.timeMinutes || 0;
    setCheckpoints([
      ...checkpoints,
      { timeMinutes: lastMin + 15, zeroIndication: 0, loadIndication: testLoad },
    ]);
  };

  const handleRemoveCheckpoint = (index) => {
    setCheckpoints(checkpoints.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setTestLoad(preset.testLoad);
    setCheckpoints(preset.checkpoints);
    setValidationError('');
  };

  const handleReset = () => {
    const targetLoad = Math.round(maxCap * 0.9);
    setTestLoad(targetLoad);
    setCheckpoints([
      { timeMinutes: 0, zeroIndication: 0, loadIndication: targetLoad },
      { timeMinutes: 5, zeroIndication: 0, loadIndication: targetLoad },
      { timeMinutes: 15, zeroIndication: 0, loadIndication: targetLoad },
      { timeMinutes: 30, zeroIndication: 0, loadIndication: targetLoad },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (testLoad <= 0 || testLoad > maxCap * 1.05) {
      setValidationError(`Warm-up test load (${testLoad}g) is invalid or exceeds Max.`);
      return;
    }
    if (!checkpoints || checkpoints.length < 2) {
      setValidationError('At least two time observations are required (Clause A.4.5).');
      return;
    }

    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      if (cp.timeMinutes === undefined || isNaN(cp.timeMinutes) || cp.timeMinutes < 0) {
        setValidationError(`Checkpoint #${i + 1}: Time must be non-negative.`);
        return;
      }
      if (cp.zeroIndication === undefined || isNaN(cp.zeroIndication)) {
        setValidationError(`Checkpoint #${i + 1}: Zero indication is required.`);
        return;
      }
      if (cp.loadIndication === undefined || isNaN(cp.loadIndication)) {
        setValidationError(`Checkpoint #${i + 1}: Load indication is required.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        testLoad: Number(testLoad),
        checkpoints: checkpoints.map((cp) => ({
          timeMinutes: Number(cp.timeMinutes),
          zeroIndication: Number(cp.zeroIndication),
          loadIndication: Number(cp.loadIndication),
        })),
      };

      const res = await onSubmitTest('warm_up', payload);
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
        {/* Test Load Setting */}
<<<<<<< Updated upstream
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
=======
        <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
>>>>>>> Stashed changes
          <div>
            <label className="block font-bold text-[#003366]">
              Warm-up Test Load (Near Max)
            </label>
            <p className="text-slate-600 text-[11px]">
              Clause 3.9.1: Instrument switched on after being disconnected for at least 8 hours.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={testLoad}
              onChange={(e) => setTestLoad(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-slate-700 font-semibold">grams</span>
          </div>
        </div>

        {/* Checkpoints Table */}
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-36">Checkpoint Time</th>
                <th>Zero Indication (g)</th>
                <th>Load Indication (g)</th>
                <th className="text-right">Zero Drift vs Initial</th>
                <th className="text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody>
=======
              className="w-32 bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-slate-600 font-semibold">grams</span>
          </div>
        </div>

        {/* Checkpoints Table - Classic HTML */}
        <div className="overflow-x-auto border border-slate-300 rounded-[3px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EBF3FA] text-slate-800 uppercase font-bold text-[10px] tracking-wider border-b border-slate-300">
              <tr>
                <th className="p-2.5 border-r border-slate-300">Checkpoint Time</th>
                <th className="p-2.5 border-r border-slate-300">Zero Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300">Load Indication (g)</th>
                <th className="p-2.5 border-r border-slate-300 text-right">Zero Drift vs Initial</th>
                <th className="p-2.5 text-center w-14">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
>>>>>>> Stashed changes
              {checkpoints.map((cp, idx) => {
                const initialZero = checkpoints[0]?.zeroIndication || 0;
                const drift = Math.round(Math.abs(cp.zeroIndication - initialZero) * 1e4) / 1e4;

                return (
<<<<<<< Updated upstream
                  <tr key={idx}>
                    <td>
=======
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                      <div className="flex items-center gap-1.5 font-mono">
                        <input
                          type="number"
                          step="any"
                          value={cp.timeMinutes}
                          onChange={(e) => handleUpdateCheckpoint(idx, 'timeMinutes', e.target.value)}
<<<<<<< Updated upstream
                          className="w-16 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 text-xs"
                        />
                        <span className="text-slate-600 text-xs">min</span>
                      </div>
                    </td>
                    <td>
=======
                          className="w-16 bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-slate-900 text-xs font-mono"
                        />
                        <span className="text-slate-600">min</span>
                      </div>
                    </td>
                    <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                      <input
                        type="number"
                        step="any"
                        value={cp.zeroIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'zeroIndication', e.target.value)}
                        className="w-28 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      />
                    </td>
<<<<<<< Updated upstream
                    <td>
=======
                    <td className="p-2.5 border-r border-slate-300">
>>>>>>> Stashed changes
                      <input
                        type="number"
                        step="any"
                        value={cp.loadIndication}
                        onChange={(e) => handleUpdateCheckpoint(idx, 'loadIndication', e.target.value)}
                        className="w-28 bg-white border border-slate-300 rounded-[2px] px-2.5 py-1 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      />
                    </td>
<<<<<<< Updated upstream
                    <td className="text-right font-mono font-bold text-[#003366]">
                      {drift} g <span className="text-[10px] text-slate-500 font-normal">(Limit: {Math.round(0.25 * e * 100) / 100}g)</span>
                    </td>
                    <td className="text-center">
=======
                    <td className="p-2.5 border-r border-slate-300 text-right font-mono font-bold text-slate-900">
                      {drift} g <span className="text-[10px] text-slate-500 font-normal">(Limit: {Math.round(0.25 * e * 100) / 100}g)</span>
                    </td>
                    <td className="p-2.5 text-center">
>>>>>>> Stashed changes
                      <button
                        type="button"
                        onClick={() => handleRemoveCheckpoint(idx)}
                        disabled={checkpoints.length <= 2}
<<<<<<< Updated upstream
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
=======
                        className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-20 cursor-pointer"
                        title="Delete Row"
>>>>>>> Stashed changes
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={handleAddCheckpoint}
<<<<<<< Updated upstream
          className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
=======
          className="inline-flex items-center gap-1.5 text-xs text-[#003366] bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[3px] border border-slate-300 font-semibold transition-colors cursor-pointer"
>>>>>>> Stashed changes
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Time Checkpoint</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
