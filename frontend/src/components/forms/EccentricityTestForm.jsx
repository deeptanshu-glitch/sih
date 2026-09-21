import React, { useState } from 'react';
import TestFormLayout from '../TestFormLayout';
import { OIML_TESTS_METADATA } from '../../constants/oimlTests';

export default function EccentricityTestForm({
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
  const metadata = OIML_TESTS_METADATA.find((t) => t.id === 'eccentricity');

  const defaultData = metadata.defaultObservations(instrument);
  const [load, setLoad] = useState(defaultData.load);
  const [receptorType, setReceptorType] = useState(defaultData.receptorType);
  const [zeroReading, setZeroReading] = useState(0);
  const [positions, setPositions] = useState(defaultData.positions);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(persistedResult || savedResult || null);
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
    if (onAutoFill) onAutoFill();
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
    if (onClear) onClear();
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

      const submitFn = onSubmitTest || (onCalculate ? (type, pl) => onCalculate(pl) : null);
      if (typeof submitFn === 'function') {
        const res = await submitFn('eccentricity', payload);
        setResult(res);
      }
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
      onAutoFill={handleLoadPreset}
      onClear={handleReset}
      loading={loading}
      result={result}
      validationError={validationError}
    >
      <div className="space-y-5">
        {/* Setup Row: Load, Receptor Type & Zero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Eccentric Load (L)
            </label>
            <input
              type="number"
              step="any"
              value={load}
              onChange={(e) => setLoad(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
            <span className="text-[10px] text-slate-500 mt-1 block">Usually ~ 1/3 Max ({Math.round(maxCap / 3)}g)</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Receptor Type
            </label>
            <select
              value={receptorType}
              onChange={(e) => setReceptorType(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            >
              <option value="four_points">4 Support Points / Standard Platter</option>
              <option value="cantilevers">Cantilever / Overhead Hook</option>
              <option value="rolling_load">Rolling Load / Ramp Track</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Zero Reference Reading (E0)
            </label>
            <input
              type="number"
              step="any"
              value={zeroReading}
              onChange={(e) => setZeroReading(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
            />
          </div>
        </div>

        {/* Visual Platter Positions Grid */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-800">
            Receptor Loading Positions (Indication in grams)
          </label>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 relative max-w-lg mx-auto shadow-xs">
            <div className="text-[11px] text-center text-slate-600 mb-4 font-mono font-medium">
              [ Standard 4-Corner Receptor Diagram (Clause A.4.7) ]
            </div>

              {/* Helper for Eccentricity position early warning */}
              {(() => {
                const eVal = instrument?.verificationScaleInterval || 5;
                const LVal = Number(load) || 1;
                const m = Math.abs(LVal) / eVal;
                let mpeVal = 1.0 * eVal;
                const accClass = instrument?.accuracyClass || 'III';
                if (accClass === 'I' || accClass === 'Class I') {
                  mpeVal = m <= 50000 ? 0.5 * eVal : m <= 200000 ? 1.0 * eVal : 1.5 * eVal;
                } else if (accClass === 'II' || accClass === 'Class II') {
                  mpeVal = m <= 5000 ? 0.5 * eVal : m <= 20000 ? 1.0 * eVal : 1.5 * eVal;
                } else if (accClass === 'IIII' || accClass === 'Class IIII') {
                  mpeVal = m <= 50 ? 0.5 * eVal : m <= 200 ? 1.0 * eVal : 1.5 * eVal;
                } else {
                  mpeVal = m <= 500 ? 0.5 * eVal : m <= 2000 ? 1.0 * eVal : 1.5 * eVal;
                }

                const centerError = (Number(positions.center) || LVal) - LVal;

                const getPosStatus = (posVal) => {
                  if (posVal === undefined || posVal === null || isNaN(posVal)) return null;
                  const err = (Number(posVal) - LVal) - centerError;
                  const absErr = Math.abs(err);
                  const ratio = mpeVal > 0 ? absErr / mpeVal : 0;
                  if (absErr > mpeVal) {
                    return (
                      <span className="mt-1 text-[9px] font-bold text-rose-800 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded block">
                        Exceeds MPE ({absErr}g &gt; {mpeVal}g)
                      </span>
                    );
                  }
                  if (ratio >= 0.75) {
                    return (
                      <span className="mt-1 text-[9px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.2 rounded block">
                        ⚠️ Early Warning ({Math.round(ratio * 100)}% MPE)
                      </span>
                    );
                  }
                  return (
                    <span className="mt-1 text-[9px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded block">
                      Within MPE (≤{mpeVal}g)
                    </span>
                  );
                };

                return (
                  <div className="grid grid-cols-3 gap-4 items-center">
                    {/* Corner 1: Top Left */}
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 1: Top-Left</span>
                      <input
                        type="number"
                        step="any"
                        value={positions.pos1 ?? ''}
                        onChange={(e) => handleUpdatePosition('pos1', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      />
                      {getPosStatus(positions.pos1)}
                    </div>

                    {/* Center Spacer */}
                    <div className="text-center text-slate-400 text-xs font-mono">---</div>

                    {/* Corner 2: Top Right */}
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 2: Top-Right</span>
                      <input
                        type="number"
                        step="any"
                        value={positions.pos2 ?? ''}
                        onChange={(e) => handleUpdatePosition('pos2', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      />
                      {getPosStatus(positions.pos2)}
                    </div>

                    {/* Center Position */}
                    <div className="col-start-2 bg-blue-50/60 border border-blue-200 rounded-lg p-3 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-[#003366] block mb-1">Center (Ref)</span>
                      <input
                        type="number"
                        step="any"
                        value={positions.center ?? ''}
                        onChange={(e) => handleUpdatePosition('center', e.target.value)}
                        className="w-full bg-white border border-blue-300 rounded px-2 py-1 text-center font-mono text-[#003366] text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] font-bold"
                      />
                      <span className="mt-1 text-[9px] font-bold text-blue-800 bg-blue-100 px-1.5 py-0.2 rounded block">
                        Zero Baseline Ref (E0)
                      </span>
                    </div>

                    {/* Row Spacer */}
                    <div className="col-span-3 h-0" />

                    {/* Corner 4: Bottom Left */}
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 4: Bottom-Left</span>
                      <input
                        type="number"
                        step="any"
                        value={positions.pos4 ?? ''}
                        onChange={(e) => handleUpdatePosition('pos4', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      />
                      {getPosStatus(positions.pos4)}
                    </div>

                    {/* Center Spacer */}
                    <div className="text-center text-slate-400 text-xs font-mono">---</div>

                    {/* Corner 3: Bottom Right */}
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center shadow-xs">
                      <span className="text-[10px] font-bold text-slate-700 block mb-1">Pos 3: Bottom-Right</span>
                      <input
                        type="number"
                        step="any"
                        value={positions.pos3 ?? ''}
                        onChange={(e) => handleUpdatePosition('pos3', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-center font-mono text-slate-900 text-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      />
                      {getPosStatus(positions.pos3)}
                    </div>
                  </div>
                );
              })()}
          </div>
        </div>
      </div>
    </TestFormLayout>
  );
}
