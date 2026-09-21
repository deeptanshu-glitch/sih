import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function EccentricityTestForm({ instrument, evaluationId, operator, onSubmitTest, persistedResult }) {
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'eccentricity');

  const maxCap = instrument?.maxCapacity || 15000;
  const [load, setLoad] = useState(() => metadata.defaultObservations(instrument).load);
  const [receptorType, setReceptorType] = useState('four_points');
  const [zeroReading, setZeroReading] = useState(0);
  const [positions, setPositions] = useState(() => metadata.defaultObservations(instrument).positions);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || null);
  const [validationError, setValidationError] = useState('');

  const handleUpdatePosition = (key, value) => {
    setPositions({
      ...positions,
      [key]: value === '' ? '' : parseFloat(value) || 0,
    });
  };

  const handleLoadPreset = () => {
    const preset = metadata.defaultObservations(instrument);
    setLoad(preset.load);
    setPositions(preset.positions);
    setZeroReading(0);
    setValidationError('');
  };

  const handleReset = () => {
    const targetLoad = Math.round(maxCap / 3);
    setLoad(targetLoad);
    setZeroReading(0);
    setPositions({
      center: targetLoad,
      pos1: targetLoad,
      pos2: targetLoad,
      pos3: targetLoad,
      pos4: targetLoad,
    });
    setResult(null);
    setValidationError('');
  };

  const handleSubmit = async () => {
    setValidationError('');

    if (load <= 0) {
      setValidationError('Eccentric test load must be strictly positive.');
      return;
    }
    if (load > maxCap * 1.05) {
      setValidationError(`Test load (${load}g) exceeds maximum instrument capacity (${maxCap}g).`);
      return;
    }

    const requiredKeys = ['center', 'pos1', 'pos2', 'pos3', 'pos4'];
    for (const k of requiredKeys) {
      const val = positions[k];
      if (val === undefined || val === '' || isNaN(val)) {
        setValidationError(`Missing or invalid reading for position: ${k}`);
        return;
      }
      if (val < 0 || val > maxCap * 1.1) {
        setValidationError(`Reading for ${k} (${val}g) is outside scale limits.`);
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
<<<<<<< Updated upstream
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-3.5 text-xs">
          <div>
            <label className="block font-bold text-[#003366] mb-1">
=======
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-4">
          <div>
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Eccentric Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Standard ~ 1/3 Max ({Math.round(maxCap / 3)}g)</span>
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Receptor Type
            </label>
            <select
              value={receptorType}
              onChange={(e) => setReceptorType(e.target.value)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            >
              <option value="four_points">4 Support Points / Standard Platter</option>
              <option value="cantilevers">Cantilever / Overhead Hook</option>
              <option value="rolling_load">Rolling Load / Ramp Track</option>
            </select>
          </div>

          <div>
<<<<<<< Updated upstream
            <label className="block font-bold text-[#003366] mb-1">
=======
            <label className="block text-xs font-bold text-[#003366] mb-1">
>>>>>>> Stashed changes
              Zero Reference Reading (E0)
            </label>
            <input
              type="number"
              step="any"
              value={zeroReading}
              onChange={(e) => setZeroReading(parseFloat(e.target.value) || 0)}
<<<<<<< Updated upstream
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
              className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
            />
          </div>
        </div>

        {/* Visual Platter Positions Grid */}
        <div className="space-y-2">
<<<<<<< Updated upstream
          <label className="block text-xs font-bold text-[#003366] uppercase">
            Receptor Loading Positions (Indication in grams)
          </label>

          <div className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] p-5 relative max-w-lg mx-auto">
            <div className="text-xs text-center text-slate-600 mb-3 font-semibold">
              Standard 4-Corner Receptor Diagram (Clause A.4.7)
=======
          <label className="block text-xs font-bold text-slate-800">
            Receptor Loading Positions (Indication in grams)
          </label>

          <div className="bg-[#F8FAFC] border border-slate-300 rounded-[3px] p-6 relative max-w-lg mx-auto shadow-xs">
            <div className="text-[11px] text-center text-slate-600 mb-4 font-mono font-bold">
              [ Standard 4-Corner Receptor Diagram (Clause A.4.7) ]
>>>>>>> Stashed changes
            </div>

            <div className="grid grid-cols-3 gap-3 items-center">
              {/* Corner 1: Top Left */}
<<<<<<< Updated upstream
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 1: Top-Left</span>
=======
              <div className="bg-white border border-slate-300 rounded-[2px] p-3 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 1: Top-Left</span>
>>>>>>> Stashed changes
                <input
                  type="number"
                  step="any"
                  value={positions.pos1 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos1', e.target.value)}
<<<<<<< Updated upstream
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-400 text-xs font-mono">---</div>

              {/* Corner 2: Top Right */}
<<<<<<< Updated upstream
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 2: Top-Right</span>
=======
              <div className="bg-white border border-slate-300 rounded-[2px] p-3 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 2: Top-Right</span>
>>>>>>> Stashed changes
                <input
                  type="number"
                  step="any"
                  value={positions.pos2 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos2', e.target.value)}
<<<<<<< Updated upstream
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              {/* Center Position */}
<<<<<<< Updated upstream
              <div className="col-start-2 bg-blue-50 border border-[#003366] rounded-[2px] p-2.5 text-center shadow-xs">
=======
              <div className="col-start-2 bg-blue-50/70 border border-[#003366] rounded-[2px] p-3 text-center shadow-xs">
>>>>>>> Stashed changes
                <span className="text-[10px] font-bold text-[#003366] block mb-1">Center (Ref)</span>
                <input
                  type="number"
                  step="any"
                  value={positions.center ?? ''}
                  onChange={(e) => handleUpdatePosition('center', e.target.value)}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-[#003366] rounded-[2px] px-2 py-1 text-center font-mono text-[#003366] text-xs focus:outline-none font-bold"
=======
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] font-bold"
>>>>>>> Stashed changes
                />
              </div>

              {/* Row Spacer */}
              <div className="col-span-3 h-0" />

              {/* Corner 4: Bottom Left */}
<<<<<<< Updated upstream
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 4: Bottom-Left</span>
=======
              <div className="bg-white border border-slate-300 rounded-[2px] p-3 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 4: Bottom-Left</span>
>>>>>>> Stashed changes
                <input
                  type="number"
                  step="any"
                  value={positions.pos4 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos4', e.target.value)}
<<<<<<< Updated upstream
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              {/* Center Spacer */}
              <div className="text-center text-slate-400 text-xs font-mono">---</div>

              {/* Corner 3: Bottom Right */}
<<<<<<< Updated upstream
              <div className="bg-white border border-slate-300 rounded-[2px] p-2.5 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-600 block mb-1">Pos 3: Bottom-Right</span>
=======
              <div className="bg-white border border-slate-300 rounded-[2px] p-3 text-center shadow-xs">
                <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 3: Bottom-Right</span>
>>>>>>> Stashed changes
                <input
                  type="number"
                  step="any"
                  value={positions.pos3 ?? ''}
                  onChange={(e) => handleUpdatePosition('pos3', e.target.value)}
<<<<<<< Updated upstream
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
