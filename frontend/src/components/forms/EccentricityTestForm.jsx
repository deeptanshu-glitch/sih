import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function EccentricityTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'eccentricity');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [receptorType, setReceptorType] = useState(defaultData.receptorType);
  const [zeroReading, setZeroReading] = useState(0);
  const [positions, setPositions] = useState(defaultData.positions);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const maxCap = instrument?.maxCapacity || 15000;

  const handleUpdatePosition = (name, val) => {
    setPositions({
      ...positions,
      [name]: parseFloat(val) || 0,
    });
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setLoad(preset.load);
    setReceptorType(preset.receptorType);
    setPositions(preset.positions);
    setZeroReading(0);
    setValidationError('');
  };

  const handleReset = () => {
    const third = Math.round(maxCap / 3);
    setLoad(third);
    setZeroReading(0);
    setPositions({
      center: third,
      pos1: third,
      pos2: third,
      pos3: third,
      pos4: third,
    });
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (load === undefined || isNaN(load) || load <= 0) {
      setValidationError('Please enter a valid positive test load (typically 1/3 Max).');
      return;
    }

    if (load > maxCap) {
      setValidationError(`Eccentricity test load (${load}g) cannot exceed Max (${maxCap}g).`);
      return;
    }

    // Validate positions
    const posKeys = Object.keys(positions);
    if (posKeys.length === 0) {
      setValidationError('Please enter readings for the load receptor positions.');
      return;
    }

    for (const key of posKeys) {
      const val = positions[key];
      if (val === undefined || isNaN(val) || val < 0) {
        setValidationError(`Position "${key}" reading must be a valid non-negative number.`);
        return;
      }
      if (val > maxCap * 1.1) {
        setValidationError(`Position "${key}" reading (${val}g) exceeds maximum scale capacity.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        load: Number(load),
        receptorType,
        zeroReading: Number(zeroReading) || 0,
        positions: {
          center: Number(positions.center),
          pos1: Number(positions.pos1),
          pos2: Number(positions.pos2),
          pos3: Number(positions.pos3),
          pos4: Number(positions.pos4),
        },
      };

      const res = await onSubmitTest('eccentricity', payload);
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
        {/* Setup Row: Load, Receptor Type & Zero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
              Eccentric Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Standard ~ 1/3 Max ({Math.round(maxCap / 3)}g)</span>
          </div>

          <div>
            <label className="block font-bold text-[#003366] mb-1">
              Receptor Type
            </label>
            <select
              value={receptorType}
              onChange={(e) => setReceptorType(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            >
              <option value="four_points">4 Support Points / Standard Platter</option>
              <option value="cantilevers">Cantilever / Overhead Hook</option>
              <option value="rolling_load">Rolling Load / Ramp Track</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#003366] mb-1">
              Zero Reference Reading (E0)
            </label>
            <input
              type="number"
              step="any"
              value={zeroReading}
              onChange={(e) => setZeroReading(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
            />
          </div>
        </div>

        {/* Visual Platter Positions Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#003366] uppercase">
            Receptor Loading Positions (Indication in grams)
          </label>

          <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-5 relative max-w-lg mx-auto">
            <div className="text-xs text-center text-slate-600 mb-3 font-semibold">
              Standard 4-Corner Receptor Diagram (Clause A.4.7)
            </div>

            <div className="grid grid-cols-3 gap-3 items-center">
              {/* Corner 1: Top Left */}
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 1: Top-Left</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos1 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos1', e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-400 text-xs font-mono">---</div>

              {/* Corner 2: Top Right */}
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 2: Top-Right</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos2 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos2', e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
              </div>

              {/* Center Position */}
              <div className="col-start-2 bg-blue-50 border border-[#003366] rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-[#003366] block mb-1">Center (Ref)</span>
                <input
                  type="number"
                  step="any"
                  value={positions.center ?? ''}
                  onChange={(e) => handleUpdatePosition('center', e.target.value)}
                  className="w-full bg-white border border-[#003366] rounded-[2px] px-2 py-1 text-center font-mono text-[#003366] text-xs focus:outline-none font-bold"
                />
              </div>

              {/* Row Spacer */}
              <div className="col-span-3 h-0" />

              {/* Corner 4: Bottom Left */}
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 4: Bottom-Left</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos4 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos4', e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-400 text-xs font-mono">---</div>

              {/* Corner 3: Bottom Right */}
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 3: Bottom-Right</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos3 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos3', e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
