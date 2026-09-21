import React, { useState } from 'react';
import { 
  X, 
  Scale, 
  Save, 
  Send, 
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createInstrument, createEvaluationSession, submitApplication } from '../../services/api';

export default function CreateApplicationModal({ isOpen, onClose, onSuccess }) {
  const { currentUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formData, setFormData] = useState({
    // Step 1: Manufacturer Info
    manufacturerName: currentUser?.organization || currentUser?.name || '',
    licenseNumber: 'IND/LM/2026/MFG-001',
    applicantEmail: currentUser?.email || '',
    contactPerson: currentUser?.name || '',
    phone: currentUser?.phone || '+91 11 2338 4000',
    addressStreet: 'Plot 41, Industrial Area',
    addressCity: 'New Delhi',
    addressState: 'Delhi',
    addressPostalCode: '110001',
    addressCountry: 'India',

    // Step 2: Instrument Specs
    modelName: '',
    modelNumber: '',
    instrumentType: 'Electronic Non-Automatic Weighing Instrument',
    indicationType: 'Digital Electronic Display (LED/LCD)',
    powerSource: '230V AC Mains (50 Hz) / Internal Rechargeable Battery',
    installationType: 'Benchtop / Fixed',
    isPortable: 'Yes',
    hasTare: 'Subtractive Tare Device',
    hasZeroSetting: 'Semi-automatic Zero-Setting',
    evaluationType: 'pattern_approval',

    // Step 3: Capacity & Accuracy Classes
    accuracyClass: 'III',
    maxCapacity: '15000',
    minCapacity: '100',
    verificationScaleInterval: '5',
    scaleInterval: '5',
    unit: 'g',
    temperatureRange: '-10°C to +40°C',
    serialNumber: '',
    notes: '',
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage('');
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (!formData.manufacturerName.trim()) {
        setErrorMessage('Manufacturer / Organization Name is required.');
        return false;
      }
      if (!formData.applicantEmail.trim()) {
        setErrorMessage('Official Applicant Email is required.');
        return false;
      }
    }
    if (step === 2) {
      if (!formData.modelName.trim()) {
        setErrorMessage('Instrument Model Name / Designation is required.');
        return false;
      }
    }
    if (step === 3) {
      const max = parseFloat(formData.maxCapacity);
      const min = parseFloat(formData.minCapacity);
      const e = parseFloat(formData.verificationScaleInterval);
      const d = parseFloat(formData.scaleInterval);

      if (isNaN(max) || max <= 0) {
        setErrorMessage('Maximum Capacity (Max) must be a positive number.');
        return false;
      }
      if (isNaN(min) || min < 0) {
        setErrorMessage('Minimum Capacity (Min) must be zero or positive.');
        return false;
      }
      if (max <= min) {
        setErrorMessage('Maximum Capacity (Max) must be strictly greater than Minimum Capacity (Min).');
        return false;
      }
      if (isNaN(e) || e <= 0) {
        setErrorMessage('Verification scale interval (e) must be greater than 0.');
        return false;
      }
      if (isNaN(d) || d <= 0) {
        setErrorMessage('Scale interval (d) must be greater than 0.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setErrorMessage('');
    setCurrentStep((prev) => prev - 1);
  };

  const handleExecuteSave = async (shouldSubmitImmediately) => {
    if (!validateStep(3)) {
      setCurrentStep(3);
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // 1. Create Instrument Entry in MongoDB
      const createdInst = await createInstrument({
        modelName: formData.modelName.trim(),
        instrumentType: formData.instrumentType,
        accuracyClass: formData.accuracyClass,
        maxCapacity: Number(formData.maxCapacity),
        minCapacity: Number(formData.minCapacity),
        verificationScaleInterval: Number(formData.verificationScaleInterval),
        scaleInterval: Number(formData.scaleInterval),
        unit: formData.unit || 'g',
        indicationType: formData.indicationType,
        powerSource: formData.powerSource,
        installationType: formData.installationType,
        tare: formData.hasTare,
        zeroSetting: formData.hasZeroSetting,
        serialNumber: formData.serialNumber || `SN-${Date.now().toString().slice(-6)}`,
      });

      const instId = createdInst._id || createdInst.id;

      // 2. Create Application / Evaluation Session
      const evalSession = await createEvaluationSession({
        instrumentId: instId,
        evaluationType: formData.evaluationType || 'pattern_approval',
        applicantName: formData.manufacturerName || currentUser?.name,
      });

      const evalId = evalSession._id || evalSession.id;

      // 3. If submitted immediately for evaluation
      if (shouldSubmitImmediately && evalId) {
        await submitApplication(evalId);
        setSuccessMessage('Application and instrument registered and officially SUBMITTED for metrological testing.');
      } else {
        setSuccessMessage('Instrument specifications registered and application DRAFT saved successfully.');
      }

      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit application to database.');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Manufacturer Details' },
    { num: 2, title: 'Instrument Specs' },
    { num: 3, title: 'Capacity & Class' },
    { num: 4, title: 'Review & Declaration' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-lg border border-slate-300 bg-white shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-[#003366] text-white px-6 py-4 flex items-center justify-between border-b-2 border-blue-900">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-white/10 text-white border border-white/20">
              <Scale className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">
                New NAWI Model Approval Application
              </h3>
              <p className="text-xs text-blue-100">
                Pattern Approval under Section 19 of Legal Metrology Act, 2009 &amp; OIML R76
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-blue-200 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="flex items-center justify-between">
            {steps.map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    currentStep === s.num
                      ? 'bg-[#003366] text-white'
                      : currentStep > s.num
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-white text-slate-500 border border-slate-300'
                  }`}
                >
                  {currentStep > s.num ? '✓' : s.num}
                </span>
                <span className={`text-xs font-semibold hidden sm:inline ${
                  currentStep === s.num ? 'text-[#003366]' : 'text-slate-500'
                }`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mx-6 mt-4 p-3 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-[#003366] border-b border-slate-200 pb-2">
                1. Manufacturer &amp; Applicant Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Manufacturer / Organization Name *</label>
                  <input
                    type="text"
                    name="manufacturerName"
                    value={formData.manufacturerName}
                    onChange={handleChange}
                    placeholder="e.g. Apex Scales Pvt Ltd"
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Legal Metrology License Number *</label>
                  <input
                    type="text"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    placeholder="e.g. IND/LM/2026/MFG-001"
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Contact Email *</label>
                  <input
                    type="email"
                    name="applicantEmail"
                    value={formData.applicantEmail}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Telephone / Mobile *</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-[#003366] border-b border-slate-200 pb-2">
                2. Instrument Technical Design &amp; Model Specifications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model Name / Designation *</label>
                  <input
                    type="text"
                    name="modelName"
                    value={formData.modelName}
                    onChange={handleChange}
                    placeholder="e.g. Precision Bench Scale APX-15K"
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model Number / Serial Code</label>
                  <input
                    type="text"
                    name="modelNumber"
                    value={formData.modelNumber}
                    onChange={handleChange}
                    placeholder="e.g. APX-2026-PRO"
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Instrument Category *</label>
                  <select
                    name="instrumentType"
                    value={formData.instrumentType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white focus:border-[#003366] focus:outline-none"
                  >
                    <option value="Electronic Non-Automatic Weighing Instrument">Electronic Non-Automatic Weighing Instrument</option>
                    <option value="Mechanical Non-Automatic Weighing Instrument">Mechanical Non-Automatic Weighing Instrument</option>
                    <option value="Digital Price Computing Scale">Digital Price Computing Scale</option>
                    <option value="High-Precision Laboratory Balance">High-Precision Laboratory Balance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Indication / Display Device</label>
                  <input
                    type="text"
                    name="indicationType"
                    value={formData.indicationType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-[#003366] border-b border-slate-200 pb-2">
                3. Metrological Characteristics (OIML R 76-1:2006)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Accuracy Class *</label>
                  <select
                    name="accuracyClass"
                    value={formData.accuracyClass}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white focus:border-[#003366] focus:outline-none font-bold"
                  >
                    <option value="I">Class I (Special Precision)</option>
                    <option value="II">Class II (High Precision)</option>
                    <option value="III">Class III (Medium Accuracy)</option>
                    <option value="IIII">Class IIII (Ordinary Accuracy)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Max Capacity (Max) *</label>
                  <input
                    type="number"
                    name="maxCapacity"
                    value={formData.maxCapacity}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Capacity (Min) *</label>
                  <input
                    type="number"
                    name="minCapacity"
                    value={formData.minCapacity}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Verification Interval (e) *</label>
                  <input
                    type="number"
                    name="verificationScaleInterval"
                    value={formData.verificationScaleInterval}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Scale Interval (d) *</label>
                  <input
                    type="number"
                    name="scaleInterval"
                    value={formData.scaleInterval}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-slate-50/50 focus:bg-white focus:border-[#003366] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unit *</label>
                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white focus:border-[#003366] focus:outline-none font-bold"
                  >
                    <option value="g">Grams (g)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="mg">Milligrams (mg)</option>
                    <option value="t">Tonnes (t)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-[#003366] border-b border-slate-200 pb-2">
                4. Statutory Declaration &amp; Submission Confirmation
              </h4>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Model Name:</span>
                  <span className="font-bold text-slate-900">{formData.modelName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Accuracy Class:</span>
                  <span className="font-bold text-[#003366]">Class {formData.accuracyClass}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Capacity Limits:</span>
                  <span className="font-mono font-bold text-slate-800">{formData.minCapacity}{formData.unit} to {formData.maxCapacity}{formData.unit}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Intervals:</span>
                  <span className="font-mono text-slate-800">e = {formData.verificationScaleInterval}{formData.unit} | d = {formData.scaleInterval}{formData.unit}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                I hereby formally declare that all technical particulars and specifications furnished above for pattern approval under Section 19 of Legal Metrology Act, 2009 and OIML R76 are true and authentic.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handleBack}
                disabled={submitting}
                className="px-3.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleExecuteSave(false)}
              disabled={submitting}
              className="px-3.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              <Save className="w-3.5 h-3.5 text-slate-600" /> Save as Draft
            </button>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 rounded bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                Next Step <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleExecuteSave(true)}
                disabled={submitting}
                className="px-5 py-1.5 rounded bg-[#138808] hover:bg-[#0f6c06] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 text-white" />
                {submitting ? 'Submitting to Database...' : 'Submit Application'}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
