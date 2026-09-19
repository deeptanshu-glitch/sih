import React, { useState } from 'react';
import {
  FilePlus,
  Scale,
  Clock,
  CheckCircle2,
  XCircle,
  Download,
  Eye,
  Plus,
  X,
  FileCheck,
  Search,
  Filter,
  Building2,
  Calendar,
} from 'lucide-react';

export default function ApplicantDashboard({
  applications,
  onNewApplication,
  onViewCertificate,
}) {
  const [activeTab, setActiveTab] = useState('instruments'); // 'instruments' | 'new_app' | 'track' | 'certificates'
  const [showNewAppModal, setShowNewAppModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [formData, setFormData] = useState({
    modelName: '',
    accuracyClass: 'III',
    maxCapacity: 15000,
    minCapacity: 100,
    verificationScaleInterval: 5,
    scaleInterval: 5,
    powerSource: '230V AC Mains / Internal Battery',
    indicationType: 'Digital Electronic Display',
    intendedUse: 'Commercial & Retail Trade',
    remarks: '',
  });

  const handleSubmitNew = (e) => {
    e.preventDefault();
    if (!formData.modelName) return;

    const newApp = {
      id: `APP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      modelName: formData.modelName,
      accuracyClass: formData.accuracyClass,
      maxCapacity: Number(formData.maxCapacity),
      minCapacity: Number(formData.minCapacity),
      verificationScaleInterval: Number(formData.verificationScaleInterval),
      scaleInterval: Number(formData.scaleInterval),
      powerSource: formData.powerSource,
      indicationType: formData.indicationType,
      manufacturer: 'Essae-Teraoka Pvt Ltd',
      submissionDate: new Date().toISOString().split('T')[0],
      assignedEngineer: 'Unassigned',
      status: 'Submitted',
      verdict: 'Pending',
      certificateNo: null,
    };

    onNewApplication(newApp);
    setShowNewAppModal(false);
    setFormData({
      modelName: '',
      accuracyClass: 'III',
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      scaleInterval: 5,
      powerSource: '230V AC Mains / Internal Battery',
      indicationType: 'Digital Electronic Display',
      intendedUse: 'Commercial & Retail Trade',
      remarks: '',
    });
    alert('Application submitted successfully to Legal Metrology Division!');
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.modelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 flex flex-col md:flex-row">
      {/* 1. Applicant Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-300 flex flex-col shadow-sm">
        <div className="p-3.5 bg-[#F8F9FA] border-b border-slate-300">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#003366]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#003366]">
              Manufacturer Portal
            </span>
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 truncate font-medium">
            Essae-Teraoka Pvt Ltd (MFG-001)
          </div>
        </div>

        <nav className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => setShowNewAppModal(true)}
            className="w-full text-left px-3 py-2 text-xs font-bold text-white bg-[#003366] hover:bg-[#002244] rounded-[2px] flex items-center gap-2 transition-colors mb-2 shadow-xs"
          >
            <Plus className="w-4 h-4 text-[#FF9933]" />
            <span>New Application</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('instruments')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'instruments'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Scale className="w-4 h-4 text-[#003366]" />
            <span>My Submitted Instruments</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'track'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Clock className="w-4 h-4 text-[#003366]" />
            <span>Track Application Status</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('certificates')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'certificates'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Download className="w-4 h-4 text-[#003366]" />
            <span>Download Certificates</span>
          </button>
        </nav>

        {/* Quick Info Box */}
        <div className="mt-auto p-3 m-2 bg-[#F8F9FA] border border-slate-300 rounded-[2px] text-[11px] text-slate-600 space-y-1">
          <div className="font-bold text-[#003366]">Pattern Approval Helpdesk</div>
          <div>Helpline: 1800-11-4000</div>
          <div>doca-metrology@nic.in</div>
        </div>
      </aside>

      {/* 2. Applicant Main Content */}
      <main className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
        {/* Banner */}
        <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-slate-100 text-[#003366] text-xs font-bold mb-1 border border-slate-300">
                <Building2 className="w-3.5 h-3.5" />
                <span>Manufacturer Dashboard</span>
              </div>
              <h2 className="text-xl font-bold text-[#003366]">
                Weighing Instruments Pattern Approval & Testing Records
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Track submitted non-automatic weighing instrument (NAWI) models under OIML R 76-1:2006.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowNewAppModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold rounded-[2px] transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#FF9933]" />
              <span>Apply for New Model</span>
            </button>
          </div>

          {/* Filter and Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  placeholder="Search by Model Name or Application ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2.5 py-1 text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Testing">Under Testing</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content Table: Submitted Instruments */}
        <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5 border-b border-slate-200 pb-2">
            <Scale className="w-4 h-4 text-[#003366]" />
            <span>
              {activeTab === 'certificates'
                ? 'Verified Pattern Approval Certificates'
                : 'Submitted Weighing Instruments'}
            </span>
          </h3>

          <div className="overflow-x-auto">
            <table className="gov-table">
              <thead>
                <tr>
                  <th className="w-32">App ID</th>
                  <th>Model Description</th>
                  <th className="text-center w-24">Class</th>
                  <th className="text-right">Max (g)</th>
                  <th className="text-right">e (g)</th>
                  <th>Submission Date</th>
                  <th>Assigned Lab / Engineer</th>
                  <th className="text-center">Status</th>
                  <th className="text-center w-28">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-6 text-slate-500 text-xs">
                      No weighing instrument applications found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => (
                    <tr key={app.id}>
                      <td className="font-mono font-bold text-[#003366] text-xs">
                        {app.id}
                      </td>
                      <td>
                        <div className="font-bold text-slate-900">{app.modelName}</div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {app.indicationType} • {app.powerSource}
                        </div>
                      </td>
                      <td className="text-center">
                        <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-[2px] border border-slate-300 text-[10px]">
                          Class {app.accuracyClass}
                        </span>
                      </td>
                      <td className="text-right font-mono font-semibold text-slate-900">
                        {app.maxCapacity}
                      </td>
                      <td className="text-right font-mono text-[#003366] font-semibold">
                        {app.verificationScaleInterval}
                      </td>
                      <td className="text-xs text-slate-700">
                        {app.submissionDate}
                      </td>
                      <td className="text-xs text-slate-700">
                        {app.assignedEngineer || 'Unassigned'}
                      </td>
                      <td className="text-center">
                        {app.status === 'Approved' ? (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-green-50 text-[#15803D] border border-green-300">
                            Approved
                          </span>
                        ) : app.status === 'Rejected' ? (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-red-50 text-[#B91C1C] border border-red-300">
                            Rejected
                          </span>
                        ) : app.status === 'Under Testing' ? (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-amber-50 text-[#C2410C] border border-amber-300">
                            Under Testing
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-blue-50 text-[#003366] border border-blue-300">
                            Submitted
                          </span>
                        )}
                      </td>
                      <td className="text-center">
                        {app.status === 'Approved' ? (
                          <button
                            type="button"
                            onClick={() => onViewCertificate(app)}
                            className="inline-flex items-center gap-1 text-xs text-[#003366] hover:underline font-bold"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Certificate</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="inline-flex items-center gap-1 text-xs text-slate-700 hover:text-[#003366] hover:underline font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal 1: New Application Submission */}
      {showNewAppModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-300 rounded-[2px] max-w-xl w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <FilePlus className="w-5 h-5 text-[#003366]" />
                <h3 className="font-bold text-[#003366] text-sm">
                  Apply for New Weighing Model Pattern Approval (OIML R-76)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAppModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNew} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Model Commercial Name / Designation *
                </label>
                <input
                  type="text"
                  required
                  value={formData.modelName}
                  onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                  placeholder="e.g. Essae DS-215 Counter Scale"
                  className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Accuracy Class *
                  </label>
                  <select
                    value={formData.accuracyClass}
                    onChange={(e) => setFormData({ ...formData, accuracyClass: e.target.value })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  >
                    <option value="I">Class I (Special)</option>
                    <option value="II">Class II (High)</option>
                    <option value="III">Class III (Medium)</option>
                    <option value="IIII">Class IIII (Ordinary)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Max Capacity (Max in g) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({ ...formData, maxCapacity: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Min Capacity (Min in g) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.minCapacity}
                    onChange={(e) => setFormData({ ...formData, minCapacity: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Verification Scale Interval (e in g) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.verificationScaleInterval}
                    onChange={(e) => setFormData({ ...formData, verificationScaleInterval: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Actual Scale Interval (d in g) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.scaleInterval}
                    onChange={(e) => setFormData({ ...formData, scaleInterval: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Power Source
                  </label>
                  <input
                    type="text"
                    value={formData.powerSource}
                    onChange={(e) => setFormData({ ...formData, powerSource: e.target.value })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Display / Indication Type
                  </label>
                  <input
                    type="text"
                    value={formData.indicationType}
                    onChange={(e) => setFormData({ ...formData, indicationType: e.target.value })}
                    className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowNewAppModal(false)}
                  className="px-3 py-1.5 rounded-[2px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[2px] bg-[#003366] hover:bg-[#002244] text-white font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Application Details View */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-[2px] max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#003366]" />
                <h3 className="font-bold text-[#003366] text-sm">
                  Application Summary: {selectedApp.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[#F8F9FA] p-3 rounded-[2px] border border-slate-300 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Model Name</span>
                  <span className="font-bold text-slate-900">{selectedApp.modelName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Accuracy Class</span>
                  <span className="font-bold text-[#003366]">Class {selectedApp.accuracyClass}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Capacity Range</span>
                  <span className="font-bold text-slate-900">{selectedApp.minCapacity}g – {selectedApp.maxCapacity}g</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Scale Interval (e / d)</span>
                  <span className="font-bold text-slate-900">{selectedApp.verificationScaleInterval}g / {selectedApp.scaleInterval}g</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 font-bold uppercase text-[10px]">Processing Timeline:</span>
                <div className="space-y-1.5 pl-2 border-l-2 border-[#003366]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700 font-semibold">1. Application Lodged:</span>
                    <span className="font-mono text-slate-600">{selectedApp.submissionDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700 font-semibold">2. Assigned Engineer:</span>
                    <span className="font-mono text-[#003366] font-bold">{selectedApp.assignedEngineer || 'Pending Allocation'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700 font-semibold">3. Current Status:</span>
                    <span className="font-bold text-[#003366]">{selectedApp.status}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-1.5 bg-[#003366] text-white text-xs font-bold rounded-[2px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
