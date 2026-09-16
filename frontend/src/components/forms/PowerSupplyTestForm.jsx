import React, { useState } from 'react';
import { Plus, Trash2, Zap } from 'lucide-react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function PowerSupplyTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'power_supply');

  const defaultData = metadata.defaultObservations(instrument);
  const [nominalVoltage, setNominalVoltage] = useState(defaultData.nominalVoltage);
  const [testConditions, setTestConditions] = useState(defaultData.testConditions);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;
  const e = instrument?.verificationScaleInterval || 5;

  const handleUpdateCondition = (index, field, value) => {
    const updated = [...testConditions];
    updated[index] = { ...updated[index], [field]: value };
    setTestConditions(updated);
  };

  const handleAddCondition = () => {
    setTestConditions([
      ...testConditions,
      { voltage: nominalVoltage, condition: 'Custom Step', load: maxCap / 2, indication: maxCap / 2, deltaL: e / 2 },
    ]);
  };

  const handleRemoveCondition = (index) => {
    setTestConditions(testConditions.filter((_, i) => i !== index));
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setNominalVoltage(preset.nominalVoltage);
    setTestConditions(preset.testConditions);
    setValidationError('');
  };

  const handleReset = () => {
    const half = Math.round(maxCap / 2);
    setNominalVoltage(230);
    setTestConditions([
      { voltage: 230, condition: 'Nominal (100%)', load: half, indication: half, deltaL: e / 2 },
      { voltage: 253, condition: 'Upper Limit (110%)', load: half, indication: half, deltaL: e / 2 },
      { voltage: 195.5, condition: 'Lower Limit (85%)', load: half, indication: half, deltaL: e / 2 },
    ]);
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (!Array.isArray(testConditions) || testConditions.length === 0) {
      setValidationError('Please enter voltage conditions to test.');
      return;
    }

    for (let i = 0; i < testConditions.length; i++) {
      const c = testConditions[i];
      if (c.voltage === undefined || isNaN(c.voltage) || c.voltage <= 0) {
        setValidationError(`Condition #${i + 1} requires a valid positive voltage.`);
        return;
      }
      if (c.load === undefined || isNaN(c.load) || c.load <= 0) {
        setValidationError(`Condition #${i + 1} requires a valid positive test load.`);
        return;
      }
      if (c.indication === undefined || isNaN(c.indication)) {
        setValidationError(`Condition #${i + 1} requires a valid numeric indication.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        nominalVoltage: Number(nominalVoltage) || 230,
        testConditions: testConditions.map((c) => ({
          voltage: Number(c.voltage),
          condition: c.condition || 'Voltage test',
          load: Number(c.load),
          indication: Number(c.indication),
          deltaL: c.deltaL !== null && c.deltaL !== undefined ? Number(c.deltaL) : null,
        })),
      };

      const res = await onSubmitTest('power_supply', payload);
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
          <strong className="text-white block mb-1">Clause 3.9.3 AC Voltage Variations:</strong>
          Weighing performance shall remain within MPE under extreme supply voltage limits: nominal (+10% and -15%).
        </div>

        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-200">
              Nominal Mains Voltage (V_nom)
            </label>
            <p className="text-[11px] text-slate-500">Standard India supply: 230V AC 50Hz</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={nominalVoltage}
              onChange={(e) => setNominalVoltage(parseFloat(e.target.value) || 230)}
              className="w-28 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-right font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <span className="text-xs text-slate-400">Volts</span>
          </div>
        </div>

        {/* Voltage Conditions Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Condition Title</th>
                <th className="p-3">Voltage (V)</th>
                <th className="p-3">Load L (g)</th>
                <th className="p-3">Indication I (g)</th>
                <th className="p-3">Turning Pt ΔL (g)</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {testConditions.map((c, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-slate-300">
                    <input
                      type="text"
                      value={c.condition}
                      onChange={(e) => handleUpdateCondition(idx, 'condition', e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white text-xs w-36"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={c.voltage}
                      onChange={(e) => handleUpdateCondition(idx, 'voltage', parseFloat(e.target.value) || 0)}
                      className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={c.load}
                      onChange={(e) => handleUpdateCondition(idx, 'load', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={c.indication}
                      onChange={(e) => handleUpdateCondition(idx, 'indication', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="number"
                      step="any"
                      value={c.deltaL ?? ''}
                      onChange={(e) => handleUpdateCondition(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                      className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono text-xs"
                      placeholder="0.5e"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveCondition(idx)}
                      disabled={testConditions.length <= 1}
                      className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-20"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={handleAddCondition}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          <span>Add Voltage Step</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
