import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Search, 
  Plus, 
  Building2, 
  Trash2, 
  RefreshCw, 
  Sliders, 
  CheckCircle2, 
  Zap,
  Tag
} from 'lucide-react';
import { fetchInstruments, fetchMyInstruments, createInstrument, deleteInstrument } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function InstrumentRegistry({ isManufacturerOnly = false }) {
  const { currentRole, currentUser } = useAuth();
  const [instruments, setInstruments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');

  // New Instrument Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    modelName: '',
    instrumentType: 'Electronic Non-Automatic Weighing Instrument',
    maxCapacity: 15000,
    minCapacity: 100,
    verificationScaleInterval: 5,
    scaleInterval: 5,
    unit: 'g',
    accuracyClass: 'III',
    indicationType: 'Digital VFD Display',
    powerSource: '230V AC Mains / Internal Rechargeable Battery',
    installationType: 'Benchtop / Fixed',
    tare: 'Subtractive Tare Device',
    zeroSetting: 'Semi-automatic Zero-Setting',
    serialNumber: '',
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const loadInstruments = async () => {
    setLoading(true);
    try {
      let data = [];
      if (isManufacturerOnly || currentRole === 'manufacturer') {
        data = await fetchMyInstruments();
      } else {
        data = await fetchInstruments({ search, accuracyClass: classFilter });
      }
      setInstruments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInstruments();
  }, [search, classFilter, currentRole]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (Number(formData.maxCapacity) <= Number(formData.minCapacity)) {
      setFormError('Max Capacity must be strictly greater than Min Capacity');
      return;
    }

    try {
      await createInstrument({
        ...formData,
        maxCapacity: Number(formData.maxCapacity),
        minCapacity: Number(formData.minCapacity),
        verificationScaleInterval: Number(formData.verificationScaleInterval),
        scaleInterval: Number(formData.scaleInterval),
      });
      setFormSuccess('Instrument registered successfully in national database.');
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess('');
        loadInstruments();
      }, 1000);
    } catch (err) {
      setFormError(err.message || 'Failed to register instrument');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this instrument registration?')) return;
    try {
      await deleteInstrument(id);
      loadInstruments();
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  const filtered = instruments.filter(
    (inst) =>
      inst.modelName?.toLowerCase().includes(search.toLowerCase()) ||
      inst.instrumentType?.toLowerCase().includes(search.toLowerCase()) ||
      inst.manufacturerId?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#003366]" />
            {isManufacturerOnly ? 'My Registered Weighing Instruments' : 'National Instrument & Model Specifications Registry'}
          </h2>
          <p className="text-xs text-slate-500">
            Official Non-Automatic Weighing Instruments (NAWI) technical parameter repository ({instruments.length} Total)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            <span>Register Instrument Spec</span>
          </button>
          <button
            onClick={loadInstruments}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Instruments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Controls (Show entries + Search) & Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
          {/* Top Left: Show [ 10 ˅ ] entries */}
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Show</span>
            <select
              value={10}
              onChange={() => {}}
              className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-600">entries</span>
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
              (Total {filtered.length} matching instruments)
            </span>
          </div>

          {/* Top Right: Search: [ input box ] */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Search:</span>
            <div className="relative">
              <input
                type="text"
                placeholder="Search model, type, mfr..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] w-48 sm:w-64"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Accuracy Class Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Accuracy Class Filter:</span>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
            >
              <option value="all">All Classes (I, II, III, IIII)</option>
              <option value="I">Class I (Special Precision)</option>
              <option value="II">Class II (High Precision)</option>
              <option value="III">Class III (Medium Commercial)</option>
              <option value="IIII">Class IIII (Ordinary)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Instruments Table */}
      <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-[#003366] text-white uppercase text-[11px] tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Model Name & Type</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Manufacturer & License</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Capacity (Min - Max)</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Intervals (e / d)</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Accuracy Class</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-600">
                    <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-blue-50 text-[#003366] mb-2 animate-spin">
                      <Scale className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-xs text-slate-800">Loading instrument specifications from MongoDB...</p>
                    <p className="text-[11px] text-slate-400">Fetching technical parameters</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-600">
                    <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {isManufacturerOnly
                        ? 'No instruments registered under your manufacturer profile yet. Click "Register Instrument Spec" to add one.'
                        : 'No instrument specifications match your search or accuracy class filter in the database.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((inst) => {
                  const mfr = inst.manufacturerId || {};
                  return (
                    <tr key={inst.id || inst._id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{inst.modelName}</div>
                        <div className="text-[11px] text-slate-500">{inst.instrumentType}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#003366]">{mfr.name || 'Apex Scale Manufacturing'}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{mfr.licenseNumber || 'IND-LM-2026'}</div>
                      </td>
                      <td className="px-4 py-3 font-mono">
                        <span className="font-bold text-slate-900">{inst.minCapacity} {inst.unit || 'g'}</span>
                        <span className="text-slate-400 mx-1">to</span>
                        <span className="font-bold text-[#003366]">{inst.maxCapacity} {inst.unit || 'g'}</span>
                      </td>
                      <td className="px-4 py-3 font-mono">
                        <div>e = {inst.verificationScaleInterval} {inst.unit || 'g'}</div>
                        <div className="text-slate-400 text-[10px]">d = {inst.scaleInterval} {inst.unit || 'g'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 text-slate-800 border border-slate-300">
                          Class {inst.accuracyClass}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleDelete(inst.id || inst._id)}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title="Delete Spec"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Instrument Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl rounded-lg bg-white p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <h3 className="text-sm font-bold text-[#003366] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#003366]" />
                Register New Weighing Instrument Specification
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-2.5 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="mb-3 p-2.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.modelName}
                    onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                    placeholder="e.g. Apex Industrial Weigh-Max AP-5000"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Accuracy Class *</label>
                  <select
                    value={formData.accuracyClass}
                    onChange={(e) => setFormData({ ...formData, accuracyClass: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] bg-white font-semibold"
                  >
                    <option value="I">Class I (Special)</option>
                    <option value="II">Class II (High)</option>
                    <option value="III">Class III (Medium Commercial)</option>
                    <option value="IIII">Class IIII (Ordinary)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Measurement Unit</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] bg-white"
                  >
                    <option value="g">Grams (g)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="mg">Milligrams (mg)</option>
                    <option value="t">Tonnes (t)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Capacity (Max) *</label>
                  <input
                    type="number"
                    required
                    step="any"
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min Capacity (Min) *</label>
                  <input
                    type="number"
                    required
                    step="any"
                    value={formData.minCapacity}
                    onChange={(e) => setFormData({ ...formData, minCapacity: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Verification Interval (e) *</label>
                  <input
                    type="number"
                    required
                    step="any"
                    value={formData.verificationScaleInterval}
                    onChange={(e) => setFormData({ ...formData, verificationScaleInterval: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Scale Interval (d) *</label>
                  <input
                    type="number"
                    required
                    step="any"
                    value={formData.scaleInterval}
                    onChange={(e) => setFormData({ ...formData, scaleInterval: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366] font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Indication Type</label>
                  <input
                    type="text"
                    value={formData.indicationType}
                    onChange={(e) => setFormData({ ...formData, indicationType: e.target.value })}
                    placeholder="Digital VFD / LCD"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Power Source</label>
                  <input
                    type="text"
                    value={formData.powerSource}
                    onChange={(e) => setFormData({ ...formData, powerSource: e.target.value })}
                    placeholder="230V AC Mains / Rechargeable Battery"
                    className="w-full px-3 py-2 rounded border border-slate-300 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#003366] hover:bg-[#002244] text-white font-bold cursor-pointer"
                >
                  Register Technical Spec
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
