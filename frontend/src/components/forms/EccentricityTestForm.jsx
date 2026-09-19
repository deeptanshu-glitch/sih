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
      <div className="space-y-5">
        {/* Setup Row: Load, Receptor Type & Zero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Eccentric Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Usually ~ 1/3 Max ({Math.round(maxCap / 3)}g)</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Receptor Type
            </label>
            <select
              value={receptorType}
              onChange={(e) => setReceptorType(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="four_points">4 Support Points / Standard Platter</option>
              <option value="cantilevers">Cantilever / Overhead Hook</option>
              <option value="rolling_load">Rolling Load / Ramp Track</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Zero Reference Reading (E0)
            </label>
            <input
              type="number"
              step="any"
              value={zeroReading}
              onChange={(e) => setZeroReading(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Visual Platter Positions Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-200">
            Receptor Loading Positions (Indication in grams)
          </label>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative max-w-lg mx-auto shadow-inner">
            <div className="text-[11px] text-center text-slate-500 mb-4 font-mono">
              [ Standard 4-Corner Receptor Diagram (Clause A.4.7) ]
            </div>

            <div className="grid grid-cols-3 gap-4 items-center">
              {/* Corner 1: Top Left */}
              <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-center">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Pos 1: Top-Left</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos1 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos1', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-600 text-xs font-mono">---</div>

              {/* Corner 2: Top Right */}
              <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-center">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Pos 2: Top-Right</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos2 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos2', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Center Position */}
              <div className="col-start-2 bg-indigo-950/50 border border-indigo-700/80 rounded-xl p-3 text-center shadow-lg shadow-indigo-950/50">
                <span className="text-[10px] font-bold text-indigo-300 block mb-1">Center (Ref)</span>
                <input
                  type="number"
                  step="any"
                  value={positions.center ?? ''}
                  onChange={(e) => handleUpdatePosition('center', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              {/* Row Spacer */}
              <div className="col-span-3 h-0" />

              {/* Corner 4: Bottom Left */}
              <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-center">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Pos 4: Bottom-Left</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos4 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos4', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-600 text-xs font-mono">---</div>

              {/* Corner 3: Bottom Right */}
              <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-center">
                <span className="text-[10px] font-bold text-slate-400 block mb-1">Pos 3: Bottom-Right</span>
                <input
                  type="number"
                  step="any"
                  value={positions.pos3 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos3', e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
