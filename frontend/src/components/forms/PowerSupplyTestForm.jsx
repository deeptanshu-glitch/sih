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
        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3 text-xs text-slate-800">
          <strong className="text-[#003366] block mb-1">Clause 3.9.3 AC Voltage Variations:</strong>
          Weighing performance shall remain within MPE under extreme supply voltage limits: nominal (+10% and -15%).
        </div>

        <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#003366]">
              Nominal Mains Voltage (V_nom)
            </label>
            <p className="text-[11px] text-slate-600">Standard India supply: 230V AC 50Hz</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="any"
              value={nominalVoltage}
              onChange={(e) => setNominalVoltage(parseFloat(e.target.value) || 230)}
              className="w-28 bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-right font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-xs text-slate-700 font-semibold">Volts</span>
          </div>
        </div>

        {/* Voltage Conditions Table */}
        <div className="overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th>Condition Title</th>
                <th>Voltage (V)</th>
                <th>Load L (g)</th>
                <th>Indication I (g)</th>
                <th>Turning Pt ΔL (g)</th>
                <th className="text-center w-16">Action</th>
              </tr>
            </thead>
            <tbody>
              {testConditions.map((c, idx) => (
                <tr key={idx}>
                  <td className="font-semibold text-slate-800">
                    <input
                      type="text"
                      value={c.condition}
                      onChange={(e) => handleUpdateCondition(idx, 'condition', e.target.value)}
                      className="bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 text-xs w-36 focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={c.voltage}
                      onChange={(e) => handleUpdateCondition(idx, 'voltage', parseFloat(e.target.value) || 0)}
                      className="w-20 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={c.load}
                      onChange={(e) => handleUpdateCondition(idx, 'load', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={c.indication}
                      onChange={(e) => handleUpdateCondition(idx, 'indication', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={c.deltaL ?? ''}
                      onChange={(e) => handleUpdateCondition(idx, 'deltaL', e.target.value === '' ? null : parseFloat(e.target.value))}
                      className="w-20 bg-white border border-slate-300 rounded-[2px] px-2 py-0.5 text-slate-900 font-mono text-xs focus:outline-none focus:border-[#003366]"
                      placeholder="0.5e"
                    />
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveCondition(idx)}
                      disabled={testConditions.length <= 1}
                      className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-20"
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
          className="inline-flex items-center gap-1 text-xs text-slate-700 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-[2px] border border-slate-300 font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5 text-[#003366]" />
          <span>Add Voltage Step</span>
        </button>
      </div>
    </TestFormLayout>
  );
}
