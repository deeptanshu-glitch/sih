import React, { useState, useEffect } from 'react';
import { Scale, Play, CheckCircle2, Thermometer, Wind, Gauge, Zap, User, Info } from 'lucide-react';
import { EVALUATION_TYPES } from '../constants/oimlTests';
import { fetchInstruments, fetchTestApplicability, createEvaluationSession } from '../services/api';

export default function EvaluationSetup({ onSessionStarted }) {
  const [instruments, setInstruments] = useState([]);
  const [selectedInstrumentId, setSelectedInstrumentId] = useState('');
  const [evaluationType, setEvaluationType] = useState('initial_verification');
  const [loading, setLoading] = useState(false);
  const [applicabilityPreview, setApplicabilityPreview] = useState(null);

  // Environmental conditions & operator
  const [labConditions, setLabConditions] = useState({
    temperatureC: 23.0,
    humidityPct: 52,
    pressureHpa: 1013,
    supplyVoltage: 230,
    operator: 'R. Sharma (Metrology Officer)',
    notes: 'OIML R-76 standard verification cycle',
  });

  useEffect(() => {
    async function load() {
      const list = await fetchInstruments();
      setInstruments(list);
      if (list.length > 0) {
        setSelectedInstrumentId(list[0].id || list[0]._id);
      }
    }
    load();
  }, []);

  const selectedInstrument = instruments.find(
    (i) => (i.id || i._id) === selectedInstrumentId
  );

  // Fetch preview of test applicability when instrument or type changes
  useEffect(() => {
    if (!selectedInstrument) return;
    async function updatePreview() {
      const data = await fetchTestApplicability(
        selectedInstrument.id || selectedInstrument._id,
        evaluationType,
        selectedInstrument
      );
      setApplicabilityPreview(data);
    }
    updatePreview();
  }, [selectedInstrumentId, evaluationType]);

  const handleStartSession = async (e) => {
    e.preventDefault();
    if (!selectedInstrument) return;

    setLoading(true);
    try {
      const sessionData = await createEvaluationSession({
        instrumentId: selectedInstrument.id || selectedInstrument._id,
        instrument: selectedInstrument,
        evaluationType,
        labConditions,
        environmentalConditions: {
          temperature: labConditions.temperatureC,
          relativeHumidity: labConditions.humidityPct,
          atmosphericPressure: labConditions.pressureHpa,
        },
        notes: labConditions.notes,
      });

      const applicability = await fetchTestApplicability(
        selectedInstrument.id || selectedInstrument._id,
        evaluationType,
        selectedInstrument
      );

      onSessionStarted({
        session: sessionData,
        instrument: selectedInstrument,
        evaluationType,
        applicability,
        operator: labConditions.operator,
      });
    } catch (err) {
      alert('Error initializing session: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-8">
        {/* Step 1 Title */}
        <div className="border-b border-slate-200 pb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#003366] text-xs font-semibold mb-2">
            <Scale className="w-3.5 h-3.5" />
            <span>Step 1: Evaluation Session Setup</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Non-Automatic Weighing Instrument (NAWI) Session Configuration
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Select the instrument model and legal metrology verification context as per OIML R-76 recommendations.
          </p>
        </div>

        <form onSubmit={handleStartSession} className="space-y-6">
          {/* 1. Instrument Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              Select Instrument Model
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {instruments.map((inst) => {
                const id = inst.id || inst._id;
                const isSelected = selectedInstrumentId === id;
                return (
                  <div
                    key={id}
                    onClick={() => setSelectedInstrumentId(id)}
                    className={`cursor-pointer rounded-xl p-4 border transition-all duration-200 ${
                      isSelected
                        ? 'bg-blue-50/70 border-[#003366] shadow-xs ring-1 ring-[#003366]'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        Class {inst.accuracyClass}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#003366]" />}
                    </div>
                    <div className="font-semibold text-sm text-slate-900">{inst.modelName}</div>
                    <div className="text-xs text-slate-600 mt-1">
                      {inst.manufacturerId?.name || 'Authorized Manufacturer'}
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between text-[11px] text-slate-600">
                      <span>Max: <strong className="text-slate-900">{inst.maxCapacity} g</strong></span>
                      <span>e: <strong className="text-slate-900">{inst.verificationScaleInterval} g</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedInstrument && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
                <div>
                  <span className="text-slate-600 block text-[11px]">Verification Interval (e)</span>
                  <strong className="text-slate-900 text-sm">{selectedInstrument.verificationScaleInterval} g</strong>
                </div>
                <div>
                  <span className="text-slate-600 block text-[11px]">Scale Interval (d)</span>
                  <strong className="text-slate-900 text-sm">{selectedInstrument.scaleInterval} g</strong>
                </div>
                <div>
                  <span className="text-slate-600 block text-[11px]">Min Capacity (Min)</span>
                  <strong className="text-slate-900 text-sm">{selectedInstrument.minCapacity} g</strong>
                </div>
                <div>
                  <span className="text-slate-600 block text-[11px]">Power Source</span>
                  <strong className="text-slate-900 text-sm truncate block">{selectedInstrument.powerSource}</strong>
                </div>
              </div>
            )}
          </div>

          {/* 2. Evaluation Type Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              Evaluation Context / Purpose
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {EVALUATION_TYPES.map((type) => {
                const isSelected = evaluationType === type.value;
                return (
                  <div
                    key={type.value}
                    onClick={() => setEvaluationType(type.value)}
                    className={`cursor-pointer rounded-xl p-4 border transition-all duration-200 ${
                      isSelected
                        ? 'bg-blue-50/70 border-[#003366] shadow-xs ring-1 ring-[#003366]'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold text-[#003366]">{type.badge}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#003366]" />}
                    </div>
                    <div className="font-semibold text-sm text-slate-900">{type.name}</div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{type.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic Applicability Live Banner */}
          {applicabilityPreview && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#003366] font-semibold">
                  <Info className="w-4 h-4" />
                  <span>
                    Test Applicability Filter: {applicabilityPreview.applicableCount} of {applicabilityPreview.totalTests} Tests Active
                  </span>
                </div>
                <span className="text-slate-600 text-[11px]">
                  Engine: OIML R 76-1:2006 Clause 3.10
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {applicabilityPreview.tests?.map((t) => (
                  <span
                    key={t.testType}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      t.applicable
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                    }`}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 3. Laboratory / Environmental Conditions */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-slate-600" />
              Environmental Conditions & Operator Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1 flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                  Ambient Temp (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={labConditions.temperatureC}
                  onChange={(e) => setLabConditions({ ...labConditions, temperatureC: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1 flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-blue-600" />
                  Relative Humidity (%)
                </label>
                <input
                  type="number"
                  step="1"
                  value={labConditions.humidityPct}
                  onChange={(e) => setLabConditions({ ...labConditions, humidityPct: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-indigo-600" />
                  Pressure (hPa)
                </label>
                <input
                  type="number"
                  step="1"
                  value={labConditions.pressureHpa}
                  onChange={(e) => setLabConditions({ ...labConditions, pressureHpa: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  Supply Voltage (V)
                </label>
                <input
                  type="number"
                  step="1"
                  value={labConditions.supplyVoltage}
                  onChange={(e) => setLabConditions({ ...labConditions, supplyVoltage: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  Responsible Testing Officer / Operator
                </label>
                <input
                  type="text"
                  value={labConditions.operator}
                  onChange={(e) => setLabConditions({ ...labConditions, operator: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  placeholder="Officer Name"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-slate-700 font-medium mb-1">
                  Evaluation Session Notes / Purpose
                </label>
                <input
                  type="text"
                  value={labConditions.notes}
                  onChange={(e) => setLabConditions({ ...labConditions, notes: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                  placeholder="Optional test notes..."
                />
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="border-t border-slate-200 pt-5 flex justify-end">
            <button
              type="submit"
              disabled={loading || !selectedInstrument}
              className="inline-flex items-center gap-2 bg-[#003366] hover:bg-[#002244] text-white font-semibold px-6 py-3 rounded-lg shadow transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
              <span>Initialize Test Session & Load Forms</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
