import React, { useState, useRef } from 'react';
import { 
  X, 
  Building2, 
  Scale, 
  Save, 
  Send, 
  Info, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  FileCheck,
  RefreshCw,
  Sparkles,
  FileUp,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { createInstrument, createEvaluationSession, submitApplication, extractDocumentDataViaAI } from '../../services/api';

export default function CreateApplicationModal({ isOpen, onClose, onSuccess, onSaveDraft, onSubmitApplication }) {
  const { currentUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isOcrScanning, setIsOcrScanning] = useState(false);
  const [ocrAnalysisResult, setOcrAnalysisResult] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    // Step 1: Manufacturer
    manufacturerName: currentUser?.organization || currentUser?.name || 'Essae-Teraoka Pvt Ltd',
    licenseNumber: currentUser?.licenseNumber || 'IND/LM/2026/MFG-001',
    applicantEmail: currentUser?.email || 'applicant@manufacturer.example.com',
    contactPerson: currentUser?.name || 'Authorized Officer',
    phone: currentUser?.phone || '+91 80 2521 5400',
    addressStreet: 'Plot 41, KIADB Industrial Area',
    addressCity: 'Bengaluru',
    addressState: 'Karnataka',
    addressPostalCode: '560066',
    addressCountry: 'India',

    // Step 2: Instrument Information
    modelName: '',
    modelNumber: 'DS-215-PRO',
    instrumentType: 'Electronic Non-Automatic Weighing Scale',
    indicationType: 'Digital Electronic Display (7-Segment LED / Backlit LCD)',
    powerSource: '230V AC Mains (50 Hz) / 6V Rechargeable Battery',
    installationType: 'Self-contained Counter / Tabletop Platform',
    isPortable: 'Yes',
    hasTare: 'Yes (Subtractive Tare up to 100% Max)',
    hasZeroSetting: 'Yes (Initial Zero + Semi-Automatic Zero Tracking)',
    evaluationType: 'pattern_approval',

    // Step 3: Capacity & Accuracy
    accuracyClass: 'III',
    maxCapacity: '15000',
    minCapacity: '100',
    verificationScaleInterval: '5',
    scaleInterval: '5',
    multiIntervalSupported: 'No (Single-Interval Standard Range)',
    temperatureRange: '-10°C to +40°C',
    notes: 'Commercial bench/counter weighing instrument with digital price computing facility.',
  });

  const handleScanDocumentViaAI = async (selectedFile) => {
    setIsOcrScanning(true);
    setValidationError('');
    try {
      const response = await extractDocumentDataViaAI(selectedFile || { filename: 'Manufacturer_Pattern_Approval_Dossier.pdf' });
      if (response && response.data) {
        const ext = response.data;
        setFormData((prev) => ({
          ...prev,
          manufacturerName: ext.manufacturerName || prev.manufacturerName,
          licenseNumber: ext.licenseNumber || prev.licenseNumber,
          modelName: ext.modelName || prev.modelName,
          modelNumber: ext.modelNumber || prev.modelNumber,
          accuracyClass: ext.accuracyClass || prev.accuracyClass,
          maxCapacity: String(ext.maxCapacity ?? prev.maxCapacity),
          minCapacity: String(ext.minCapacity ?? prev.minCapacity),
          verificationScaleInterval: String(ext.verificationScaleInterval ?? prev.verificationScaleInterval),
          scaleInterval: String(ext.scaleInterval ?? prev.scaleInterval),
          indicationType: ext.indicationType || prev.indicationType,
          powerSource: ext.powerSource || prev.powerSource,
          isPortable: ext.isPortable || prev.isPortable,
          hasTare: ext.hasTare || prev.hasTare,
          hasZeroSetting: ext.hasZeroSetting || prev.hasZeroSetting,
        }));
      }
      if (response && response.documentHealth) {
        setOcrAnalysisResult(response.documentHealth);
      }
    } catch (err) {
      setValidationError(err.message || 'AI document scanning failed');
    } finally {
      setIsOcrScanning(false);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (!formData.manufacturerName.trim()) {
        setValidationError('Manufacturer Name is required.');
        return false;
      }
      if (!formData.licenseNumber.trim()) {
        setValidationError('Metrology License Number is required.');
        return false;
      }
    }
    if (step === 2) {
      if (!formData.modelName.trim()) {
        setValidationError('Instrument Model Name / Designation is required.');
        return false;
      }
    }
    if (step === 3) {
      const max = parseFloat(formData.maxCapacity);
      const min = parseFloat(formData.minCapacity);
      const e = parseFloat(formData.verificationScaleInterval);
      const d = parseFloat(formData.scaleInterval);

      if (isNaN(max) || max <= 0) {
        setValidationError('Maximum Capacity (Max) must be a positive number.');
        return false;
      }
      if (isNaN(min) || min < 0) {
        setValidationError('Minimum Capacity (Min) must be zero or positive.');
        return false;
      }
      if (max <= min) {
        setValidationError('Maximum Capacity (Max) must be strictly greater than Minimum Capacity (Min).');
        return false;
      }
      if (isNaN(e) || e <= 0) {
        setValidationError('Verification scale interval (e) must be greater than 0.');
        return false;
      }
      if (isNaN(d) || d <= 0) {
        setValidationError('Scale interval (d) must be greater than 0.');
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
    setValidationError('');
    setCurrentStep((prev) => prev - 1);
  };

  const handleSaveDraft = async () => {
    if (!formData.modelName.trim()) {
      setValidationError('Please enter an Instrument Model Name to save a draft.');
      return;
    }
    setIsSubmitting(true);
    setValidationError('');

    try {
      // 1. Create instrument in DB
      const createdInst = await createInstrument({
        modelName: formData.modelName,
        modelNumber: formData.modelNumber,
        instrumentType: formData.instrumentType,
        accuracyClass: formData.accuracyClass,
        maxCapacity: Number(formData.maxCapacity) || 15000,
        minCapacity: Number(formData.minCapacity) || 100,
        verificationScaleInterval: Number(formData.verificationScaleInterval) || 5,
        scaleInterval: Number(formData.scaleInterval) || 5,
        unit: 'g',
        indicationType: formData.indicationType,
        powerSource: formData.powerSource,
        notes: formData.notes,
      });

      // 2. Create evaluation draft session
      const instId = createdInst.id || createdInst._id;
      const createdEval = await createEvaluationSession({
        instrumentId: instId,
        evaluationType: formData.evaluationType || 'pattern_approval',
        notes: formData.notes,
      });
      const generatedAppId = createdEval?.applicationNumber || createdEval?.applicationId || createdEval?.id || createdEval?._id;

      if (onSaveDraft) onSaveDraft({ ...formData, applicationId: generatedAppId });
      if (onSuccess) onSuccess({ ...formData, applicationId: generatedAppId, evaluation: createdEval });
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to save application draft in backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;
    setIsSubmitting(true);
    setValidationError('');

    try {
      // 1. Create instrument in DB
      const createdInst = await createInstrument({
        modelName: formData.modelName,
        modelNumber: formData.modelNumber,
        instrumentType: formData.instrumentType,
        accuracyClass: formData.accuracyClass,
        maxCapacity: Number(formData.maxCapacity) || 15000,
        minCapacity: Number(formData.minCapacity) || 100,
        verificationScaleInterval: Number(formData.verificationScaleInterval) || 5,
        scaleInterval: Number(formData.scaleInterval) || 5,
        unit: 'g',
        indicationType: formData.indicationType,
        powerSource: formData.powerSource,
        notes: formData.notes,
      });

      // 2. Create evaluation draft
      const instId = createdInst.id || createdInst._id;
      const createdEval = await createEvaluationSession({
        instrumentId: instId,
        evaluationType: formData.evaluationType || 'pattern_approval',
        notes: formData.notes,
      });

      // 3. Submit evaluation for statutory review
      const evalId = createdEval.id || createdEval._id;
      const submittedEval = await submitApplication(evalId);
      const generatedAppId = submittedEval?.applicationNumber || submittedEval?.applicationId || createdEval?.applicationNumber || createdEval?.applicationId || evalId;

      if (onSubmitApplication) onSubmitApplication({ ...formData, applicationId: generatedAppId });
      if (onSuccess) onSuccess({ ...formData, applicationId: generatedAppId, evaluation: submittedEval });
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to submit application to backend.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Manufacturer Details' },
    { num: 2, title: 'Instrument Info' },
    { num: 3, title: 'Capacity & Accuracy' },
    { num: 4, title: 'Configuration Review' },
    { num: 5, title: 'Statutory Declaration' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-md border border-[#D9E0EA] bg-white shadow-2xl">
        {/* Government Modal Header */}
        <div className="bg-[#0B3A82] text-white px-6 py-4 rounded-t-md flex items-center justify-between border-b border-[#082A5E]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-white/10 text-white border border-white/20">
              <Scale className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">
                NAWI Model Approval Application Form
              </h3>
              <p className="text-xs text-blue-100">
                Under Section 19 of Legal Metrology Act, 2009 & OIML R 76-1:2006
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-blue-200 hover:bg-white/10 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5-Step Stepper Bar */}
        <div className="border-b border-[#D9E0EA] bg-[#F5F7FA] px-6 py-2.5">
          <div className="flex items-center justify-between">
            {steps.map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    currentStep === s.num
                      ? 'bg-[#0B3A82] text-white'
                      : currentStep > s.num
                      ? 'bg-[#EAFBF0] text-[#16803C] border border-[#A3E9B9]'
                      : 'bg-white text-[#667085] border border-[#D9E0EA]'
                  }`}
                >
                  {currentStep > s.num ? '✓' : s.num}
                </span>
                <span className={`text-xs font-semibold hidden sm:inline ${
                  currentStep === s.num ? 'text-[#0B3A82]' : 'text-[#667085]'
                }`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {validationError && (
          <div className="mx-6 mt-4 p-3 rounded bg-[#FDEDEC] border border-[#FADBD8] text-[#B3261E] text-xs flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {/* AI Document Scanner & Auto-Fill Toolbar */}
          <div className="mb-5 p-3.5 rounded-lg border border-blue-200 bg-blue-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-[#0B3A82] text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-[#0B3A82] block">AI Technical Dossier &amp; OCR Auto-Fill</span>
                <span className="text-slate-600 text-[11px]">
                  Upload manufacturer datasheet / certificate PDF to auto-populate metrological specifications.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleScanDocumentViaAI(e.target.files[0]);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isOcrScanning}
                className="px-3 py-1.5 bg-[#0B3A82] hover:bg-[#082A5E] disabled:opacity-50 text-white rounded text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
              >
                {isOcrScanning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                    <span>Analyzing &amp; Pre-filling Form...</span>
                  </>
                ) : (
                  <>
                    <FileUp className="w-3.5 h-3.5 text-amber-300" />
                    <span>Scan Document &amp; Pre-fill via AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Document Health & Diagnostic Panel */}
          {ocrAnalysisResult && (
            <div className="mb-5 p-4 rounded-lg border border-emerald-200 bg-emerald-50/70 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>AI Document Health &amp; Diagnostic Panel: {ocrAnalysisResult.filename}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-200 text-emerald-900 border border-emerald-300">
                    Health: {ocrAnalysisResult.status} ({ocrAnalysisResult.score}/100)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Conf: {ocrAnalysisResult.confidence}
                  </span>
                </div>
              </div>

              <p className="text-slate-700 text-[11.5px]">
                Metrological fields extracted and verified against OIML R-76 standards. Form has been auto-populated with manufacturer and scale specifications.
              </p>

              {ocrAnalysisResult.inconsistencies?.length > 0 && (
                <div className="mt-2 space-y-1 pt-2 border-t border-emerald-200">
                  <span className="text-[10.5px] font-bold text-slate-700 uppercase block">
                    Detected Inconsistencies &amp; Guidance:
                  </span>
                  {ocrAnalysisResult.inconsistencies.map((inc, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 text-[11px] text-amber-900 bg-amber-100/70 border border-amber-200 px-2 py-1 rounded"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{inc.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 1: Manufacturer Details */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] border-b border-[#D9E0EA] pb-1">
                Step 1: Manufacturer & Statutory License Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Manufacturer Entity Name *
                  </label>
                  <input
                    type="text"
                    name="manufacturerName"
                    value={formData.manufacturerName}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Metrology License Number (Issued by LMD) *
                  </label>
                  <input
                    type="text"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs font-mono text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Authorized Contact Person
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Contact Email Address *
                  </label>
                  <input
                    type="email"
                    name="applicantEmail"
                    value={formData.applicantEmail}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Manufacturing Facility Registered Address
                  </label>
                  <input
                    type="text"
                    name="addressStreet"
                    value={`${formData.addressStreet}, ${formData.addressCity}, ${formData.addressState} - ${formData.addressPostalCode}`}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Instrument Information */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] border-b border-[#D9E0EA] pb-1">
                Step 2: Instrument Model & General Characteristics
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Model Name / Commercial Identification Designation *
                  </label>
                  <input
                    type="text"
                    name="modelName"
                    placeholder="e.g. Essae DS-215 Precision Electronic Counter Scale"
                    value={formData.modelName}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Model / Series Part Number
                  </label>
                  <input
                    type="text"
                    name="modelNumber"
                    value={formData.modelNumber}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Evaluation Scope
                  </label>
                  <select
                    name="evaluationType"
                    value={formData.evaluationType}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  >
                    <option value="pattern_approval">Pattern Approval (Full 14 OIML Tests)</option>
                    <option value="initial_verification">Initial Verification (5 Core Tests)</option>
                    <option value="subsequent_verification">Subsequent Verification</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Indication Type
                  </label>
                  <input
                    type="text"
                    name="indicationType"
                    value={formData.indicationType}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Power Source
                  </label>
                  <input
                    type="text"
                    name="powerSource"
                    value={formData.powerSource}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Installation / Mobility Type
                  </label>
                  <input
                    type="text"
                    name="installationType"
                    value={formData.installationType}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Tare Mechanism Functionality
                  </label>
                  <input
                    type="text"
                    name="hasTare"
                    value={formData.hasTare}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Capacity & Accuracy */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] border-b border-[#D9E0EA] pb-1">
                Step 3: Metrological Specifications (Capacity & Intervals)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    OIML Accuracy Class *
                  </label>
                  <select
                    name="accuracyClass"
                    value={formData.accuracyClass}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-bold"
                  >
                    <option value="I">Class I — Special Precision (Microbalance / Analytical)</option>
                    <option value="II">Class II — High Precision (Laboratory / Precious Metal)</option>
                    <option value="III">Class III — Medium Precision (Commercial / Industrial)</option>
                    <option value="IIII">Class IIII — Ordinary Precision (Bulk / Weighbridge)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Maximum Capacity (Max in grams) *
                  </label>
                  <input
                    type="number"
                    name="maxCapacity"
                    value={formData.maxCapacity}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs font-mono font-bold text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Minimum Capacity (Min in grams) *
                  </label>
                  <input
                    type="number"
                    name="minCapacity"
                    value={formData.minCapacity}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs font-mono text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Verification Scale Interval e (in grams) *
                  </label>
                  <input
                    type="number"
                    name="verificationScaleInterval"
                    value={formData.verificationScaleInterval}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs font-mono font-bold text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Actual Scale Interval d (in grams) *
                  </label>
                  <input
                    type="number"
                    name="scaleInterval"
                    value={formData.scaleInterval}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs font-mono text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    Operating Temperature Limits
                  </label>
                  <input
                    type="text"
                    name="temperatureRange"
                    value={formData.temperatureRange}
                    onChange={handleChange}
                    className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Configuration Review */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] border-b border-[#D9E0EA] pb-1">
                Step 4: Review Technical Specifications Before Filing
              </h4>
              <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">Manufacturer:</span>
                  <span className="font-bold text-[#172033]">{formData.manufacturerName}</span>
                </div>
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">LMD License No:</span>
                  <span className="font-mono text-[#172033]">{formData.licenseNumber}</span>
                </div>
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">Model Designation:</span>
                  <span className="font-bold text-[#0B3A82]">{formData.modelName}</span>
                </div>
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">OIML Accuracy Class:</span>
                  <span className="font-bold text-[#172033]">Class {formData.accuracyClass}</span>
                </div>
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">Capacity (Max / Min):</span>
                  <span className="font-mono text-[#172033]">{formData.maxCapacity} g / {formData.minCapacity} g</span>
                </div>
                <div className="flex justify-between border-b border-[#D9E0EA] pb-1.5">
                  <span className="text-[#667085]">Scale Intervals (e / d):</span>
                  <span className="font-mono text-[#172033]">e = {formData.verificationScaleInterval} g, d = {formData.scaleInterval} g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Resolution n = Max / e:</span>
                  <span className="font-mono font-bold text-[#0B3A82]">
                    {(parseFloat(formData.maxCapacity) / parseFloat(formData.verificationScaleInterval)).toLocaleString()} divisions
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Statutory Declaration & Submit */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] border-b border-[#D9E0EA] pb-1">
                Step 5: Statutory Undertaking & Submission
              </h4>
              <div className="p-4 rounded border border-[#BED7FB] bg-[#EAF2FF] text-xs text-[#0B3A82] leading-relaxed">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-[#0B3A82]" />
                  Applicant Statutory Declaration
                </p>
                <p>
                  I hereby solemnly declare that the technical specifications, load cell characteristics, and metrological parameters furnished for <strong>{formData.modelName}</strong> comply with the Legal Metrology (General) Rules, 2011 and OIML R-76-1:2006.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  Additional Remarks / Submission Notes
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] px-3 py-2 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="border-t border-[#D9E0EA] bg-[#F5F7FA] px-6 py-3 rounded-b-md flex items-center justify-between">
          <button
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D9E0EA] bg-white text-xs font-semibold text-[#172033] hover:bg-[#F5F7FA] disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#667085]" />
            <span>{isSubmitting ? 'Saving Draft...' : 'Save as Draft'}</span>
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 1 && (
              <button
                onClick={handleBack}
                disabled={isSubmitting}
                className="flex items-center gap-1 px-3 py-1.5 rounded border border-[#D9E0EA] bg-white text-xs font-semibold text-[#172033] disabled:opacity-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
            )}

            {currentStep < 5 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-1 px-4 py-1.5 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E] cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-5 py-1.5 rounded bg-[#16803C] hover:bg-[#126630] text-xs font-bold text-white shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{isSubmitting ? 'Submitting to Directorate...' : 'Submit Application to Legal Metrology'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
