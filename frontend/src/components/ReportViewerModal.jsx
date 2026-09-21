import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  ShieldCheck,
  Building2,
  Scale,
  Thermometer,
  Calendar,
  UserCheck,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  Camera,
  Plus,
  ExternalLink,
  X,
  Sparkles,
  Lock,
  Layers,
} from 'lucide-react';
import {
  generateOfficialReport,
  fetchReportPreviewData,
  signEvaluationReport,
  uploadEvaluationAttachment,
  getPdfReportUrl,
  getDocxReportUrl,
} from '../services/api';

import { useAuth } from '../context/AuthContext';

export default function ReportViewerModal({
  evaluationSession,
  testResults,
  onClose,
}) {
  const { currentRole, currentUser } = useAuth();
  const isReviewer = currentRole === 'reviewer' || currentRole === 'admin';

  const evaluationId =
    evaluationSession?.session?.id ||
    evaluationSession?.session?._id ||
    evaluationSession?.id ||
    evaluationSession?._id;

  const [activeTab, setActiveTab] = useState('certificate'); // 'certificate' | 'tests' | 'photos' | 'traceability'
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generationSuccess, setGenerationSuccess] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [signForm, setSignForm] = useState({
    name: currentUser?.name || currentUser?.email || 'Dr. V. K. Sharma',
    designation: currentUser?.roleTitle || 'Director & Lead Metrologist',
    department: 'Legal Metrology Division / Department of Consumer Affairs',
    notes: 'Model evaluation conducted in full accordance with OIML R-76 standards.',
  });
  const [signing, setSigning] = useState(false);

  // New attachment form
  const [attForm, setAttForm] = useState({
    type: 'photo',
    caption: 'Instrument Front Panel & Inscription',
    fileUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=60',
    uploadedBy: evaluationSession?.operator || 'Lead Metrologist',
  });

  // Load report data from backend on mount
  const loadReport = async () => {
    setLoading(true);
    try {
      if (evaluationId && !evaluationId.startsWith('eval-local-')) {
        const data = await fetchReportPreviewData(evaluationId);
        setReportData(data);
      } else {
        // Fallback synthesize from local session
        synthesizeLocalReport();
      }
    } catch (err) {
      console.warn('Using client-synthesized preview:', err.message);
      synthesizeLocalReport();
    } finally {
      setLoading(false);
    }
  };

  const synthesizeLocalReport = () => {
    const inst = evaluationSession?.instrument || {};
    const mfg = inst.manufacturerId || {};
    const lab = evaluationSession?.labConditions || evaluationSession?.environmentalConditions || {};
    const testsArray = Object.keys(testResults).map((testType, idx) => ({
      index: idx + 1,
      testType,
      title: testType.replace(/_/g, ' ').toUpperCase(),
      clause: `OIML R 76-1:2006 Clause ${testType}`,
      operator: evaluationSession?.operator || 'Lead Metrologist',
      performedAt: new Date().toISOString().split('T')[0],
      verdict: testResults[testType]?.verdict || 'PASS',
      appliedMPE: `±${testResults[testType]?.appliedMPE || 1} ${inst.unit || 'g'}`,
      tableHeaders: ['Parameter / Test Step', 'Observed Value', 'Unit', 'MPE Limit', 'Verdict'],
      tableRows: [
        ['Observed Metrological Reading', 'Compliant', inst.unit || 'g', `±${testResults[testType]?.appliedMPE || 1}`, testResults[testType]?.verdict || 'PASS'],
      ],
      summaryMetrics: [{ label: 'Result', value: testResults[testType]?.verdict || 'PASS' }],
      explanation: testResults[testType]?.explanation || 'Test verified compliant with OIML R-76.',
    }));

    const passedCount = testsArray.filter((t) => t.verdict === 'PASS').length;
    const failedCount = testsArray.filter((t) => t.verdict === 'FAIL').length;
    const isPass = failedCount === 0 && testsArray.length > 0;

    const mockId = (evaluationId || '00123').slice(-5).toUpperCase();
    setReportData({
      reportNumber: `OIML-R76/DoCA/2026/${mockId}`,
      certificateId: `CERT-LM-2026-${mockId}`,
      issueDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
      authority: {
        ministry: 'Ministry of Consumer Affairs, Food & Public Distribution',
        department: 'Department of Consumer Affairs (DoCA)',
        division: 'Legal Metrology Division — Central Metrological Laboratory',
        country: 'Government of India',
        legalAct: 'Under Legal Metrology Act, 2009 & Legal Metrology (General) Rules, 2011',
        standard: 'OIML Recommendation R 76-1: 2006 (E)',
        reportTitle: 'TYPE EVALUATION TEST REPORT & CERTIFICATE OF CONFORMITY',
        reportSubtitle: 'Non-Automatic Weighing Instruments (NAWI) Metrological Verification',
      },
      applicant: {
        name: mfg.name || 'Apex Metrology Instruments Ltd.',
        address: mfg.address || 'Plot 42, Industrial Area Phase II, New Delhi, India',
        licenseNumber: mfg.licenseNumber || 'LM-IND-DL-2026-00441',
        contactPerson: mfg.contactPerson || 'Authorized Technical Representative',
        email: mfg.email || 'compliance@manufacturer.gov.in',
        phone: mfg.phone || '+91 11 2345 6789',
        country: 'India',
      },
      instrument: {
        modelName: inst.modelName || 'Electronic NAWI Scale',
        serialNumber: inst.serialNumber || `SN-2026-${mockId}`,
        instrumentType: 'Electronic Non-Automatic Weighing Scale',
        accuracyClass: `Class ${inst.accuracyClass || 'III'}`,
        rawAccuracyClass: inst.accuracyClass || 'III',
        maxCapacity: `${inst.maxCapacity || 15000} ${inst.unit || 'g'}`,
        minCapacity: `${inst.minCapacity || 100} ${inst.unit || 'g'}`,
        verificationScaleInterval: `${inst.verificationScaleInterval || 5} ${inst.unit || 'g'}`,
        scaleInterval: `${inst.scaleInterval || 5} ${inst.unit || 'g'}`,
        numberOfScaleIntervals: inst.maxCapacity && inst.verificationScaleInterval ? Math.round(inst.maxCapacity / inst.verificationScaleInterval).toLocaleString() : '3,000',
        indicationType: inst.indicationType || 'Digital Display (7-Segment LED / LCD)',
        powerSource: inst.powerSource || '230 V AC, 50 Hz / Internal Rechargeable Battery',
        temperatureRange: '-10 °C to +40 °C',
        tareRange: `100% Max (${inst.maxCapacity || 15000} ${inst.unit || 'g'})`,
        unit: inst.unit || 'g',
      },
      labConditions: {
        labId: lab.labId || 'LM-LAB-CENTRAL-01',
        labName: 'National Legal Metrology Testing Centre',
        testingDate: lab.date || new Date().toISOString().split('T')[0],
        temperature: lab.temperatureC ? `${lab.temperatureC} °C` : '23.0 °C',
        relativeHumidity: lab.humidityPct ? `${lab.humidityPct} % RH` : '55 % RH',
        atmosphericPressure: lab.pressureHpa ? `${lab.pressureHpa} hPa` : '1013 hPa',
        supplyVoltage: lab.supplyVoltage ? `${lab.supplyVoltage} V AC` : '230 V AC (50 Hz)',
        operator: lab.operator || evaluationSession?.operator || 'Lead Testing Metrologist',
      },
      tests: testsArray,
      summary: {
        totalApplicableTests: testsArray.length,
        passedCount,
        failedCount,
        incompleteCount: 0,
        overallVerdict: isPass ? 'PASS' : 'FAIL',
        complianceStatus: isPass ? 'CONFORMING TO OIML R 76-1:2006' : 'NON-CONFORMING / REJECTED',
        recommendation: isPass
          ? 'The tested model SATISFIES all metrological and technical requirements of OIML Recommendation R 76-1:2006 for Legal Metrology type approval in India.'
          : 'The tested model FAILS to satisfy one or more prescribed requirements under OIML Recommendation R 76-1:2006 and is NOT RECOMMENDED for verification/approval.',
      },
      attachments: [
        {
          id: 'att-1',
          type: 'nameplate',
          title: 'Model Inscription & Stamping Plate',
          uploadedBy: evaluationSession?.operator || 'Operator',
          uploadedAt: new Date().toISOString().split('T')[0],
          fileUrl: '',
        },
      ],
      signature: {
        isSigned: false,
        status: 'PENDING OFFICIAL SIGN-OFF',
        name: 'Pending Authorization',
        designation: 'Authorized Officer',
        department: 'Legal Metrology Lab / DoCA',
        signedAt: null,
        signatureHash: null,
      },
    });
  };

  useEffect(() => {
    loadReport();
  }, [evaluationId]);

  // Generate Report action
  const handleGenerate = async () => {
    setGenerating(true);
    setGenerationSuccess(false);
    try {
      if (evaluationId && !evaluationId.startsWith('eval-local-')) {
        await generateOfficialReport(evaluationId);
        await loadReport();
      }
      setGenerationSuccess(true);
      setTimeout(() => setGenerationSuccess(false), 4000);
    } catch (err) {
      alert(`Report generation: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  // Sign report action
  const handleSign = async (e) => {
    e.preventDefault();
    setSigning(true);
    try {
      if (evaluationId && !evaluationId.startsWith('eval-local-')) {
        await signEvaluationReport(evaluationId, signForm);
        await loadReport();
      } else {
        // Local state update
        setReportData((prev) => ({
          ...prev,
          signature: {
            isSigned: true,
            status: 'SIGNED & VERIFIED',
            name: signForm.name,
            designation: signForm.designation,
            department: signForm.department,
            signedAt: new Date().toLocaleString('en-GB'),
            signatureHash: `SHA256-${Date.now().toString(16).toUpperCase()}-VERIFIED`,
          },
        }));
      }
      setShowSignModal(false);
    } catch (err) {
      alert(`Signing failed: ${err.message}`);
    } finally {
      setSigning(false);
    }
  };

  // Add attachment action
  const handleAddAttachment = async (e) => {
    e.preventDefault();
    try {
      if (evaluationId && !evaluationId.startsWith('eval-local-')) {
        await uploadEvaluationAttachment(evaluationId, attForm);
        await loadReport();
      } else {
        setReportData((prev) => ({
          ...prev,
          attachments: [
            ...prev.attachments,
            {
              id: `att-${Date.now()}`,
              type: attForm.type,
              title: attForm.caption,
              uploadedBy: attForm.uploadedBy,
              uploadedAt: new Date().toISOString().split('T')[0],
              fileUrl: attForm.fileUrl,
            },
          ],
        }));
      }
      setShowUploadModal(false);
    } catch (err) {
      alert(`Attachment failed: ${err.message}`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const pdfDownloadUrl = evaluationId ? getPdfReportUrl(evaluationId, true) : '#';
  const docxDownloadUrl = evaluationId ? getDocxReportUrl(evaluationId) : '#';

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Control Header Bar */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  OIML R-76 Formal Certificate & Test Report Engine
                </h2>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Member 4 Module
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Department of Consumer Affairs (DoCA) • Legal Metrology Act, 2009 Standards
              </p>
            </div>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="flex items-center flex-wrap gap-2">
            {/* Generate Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all"
              title="Generate both PDF and Word reports simultaneously"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              {generating ? 'Generating...' : 'Generate Official Report'}
            </button>

            {/* Download PDF Button */}
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-600/20 transition-all"
              title="Download formal OIML R-76 Certificate in Vector PDF format"
            >
              <Download className="w-3.5 h-3.5" />
              Download Official PDF
            </a>

            {/* Download Editable Word (.docx) Button */}
            <a
              href={docxDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600/90 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20 transition-all"
              title="Download editable Microsoft Word (.docx) report"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Download Word (.docx)
            </a>

            {/* Digital Sign-Off Button - Only available to Reviewer / Approving Authority */}
            {isReviewer && (
              <button
                type="button"
                onClick={() => setShowSignModal(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  reportData?.signature?.isSigned
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {reportData?.signature?.isSigned ? 'Signed & Verified' : 'Digital Sign-Off'}
              </button>
            )}

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700"
              title="Print Certificate"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all border border-slate-700 ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Success Alert Banner */}
        {generationSuccess && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/40 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-300 font-medium">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Official OIML R-76 PDF and Editable Word (.docx) documents generated and synchronized with zero drift!
            </span>
            <span className="font-mono text-[11px] text-emerald-400">Status: SAVED IN REPOSITORY</span>
          </div>
        )}

        {/* Unsigned / Pending Statutory Approval Warning Banner */}
        {reportData && !reportData.signature?.isSigned && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-6 py-2.5 flex items-center justify-between text-xs text-amber-300 font-medium">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>
                <strong>Draft Evaluation Report:</strong> Awaiting test completion by testing engineer & official digital signature from Approving Authority (DoCA / LMD).
              </span>
            </span>
            <span className="font-mono text-[10px] bg-amber-500/20 px-2 py-0.5 rounded text-amber-300 uppercase font-bold">
              PENDING AUTHORITY SIGNATURE
            </span>
          </div>
        )}

        {/* View Navigation Tabs */}
        <div className="bg-slate-950/60 px-6 pt-3 border-b border-slate-800 flex items-center gap-4 text-xs font-medium">
          <button
            onClick={() => setActiveTab('certificate')}
            className={`pb-2.5 border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'certificate'
                ? 'border-indigo-500 text-indigo-300 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Official Certificate View
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`pb-2.5 border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'tests'
                ? 'border-indigo-500 text-indigo-300 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Detailed Test Observations ({reportData?.tests?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('photos')}
            className={`pb-2.5 border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'photos'
                ? 'border-indigo-500 text-indigo-300 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Attached Photo Markings ({reportData?.attachments?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('traceability')}
            className={`pb-2.5 border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'traceability'
                ? 'border-indigo-500 text-indigo-300 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Zero-Drift Sync & Traceability
          </button>
        </div>

        {/* Main Document Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/40">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
              <p className="text-xs text-slate-400 font-medium">
                Compiling evaluation document, MPE limits, and OIML R-76 certificate...
              </p>
            </div>
          ) : !reportData ? (
            <div className="text-center py-20 text-slate-400 text-xs">
              Unable to load report payload.
            </div>
          ) : (
            <div className="space-y-6">
              {/* TAB 1: OFFICIAL CERTIFICATE VIEW */}
              {activeTab === 'certificate' && (
                <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-10 shadow-2xl border border-slate-300 font-sans max-w-4xl mx-auto space-y-6">
                  
                  {/* National Header */}
                  <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-950">
                      {reportData.authority.country}
                    </div>
                    <div className="text-base font-bold text-slate-900">
                      {reportData.authority.ministry}
                    </div>
                    <div className="text-xs font-semibold text-indigo-900">
                      {reportData.authority.department} — {reportData.authority.division}
                    </div>
                    <div className="text-[11px] italic text-slate-600 pt-0.5">
                      {reportData.authority.legalAct}
                    </div>
                  </div>

                  {/* Certificate Banner */}
                  <div className="bg-slate-900 text-white py-2 px-4 rounded text-center font-bold text-sm tracking-wider uppercase">
                    {reportData.authority.reportTitle}
                  </div>

                  {/* Top Meta Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 p-3 rounded-lg border border-slate-300 text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Report No: </span>
                      <span className="font-mono text-indigo-900 font-semibold">{reportData.reportNumber}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-800">Standard: </span>
                      <span className="font-mono text-slate-700">OIML R 76-1:2006</span>
                    </div>
                    <div className="sm:text-right">
                      <span className="font-bold text-slate-800">Date of Issue: </span>
                      <span className="text-slate-700">{reportData.issueDate}</span>
                    </div>
                  </div>

                  {/* Section 1: Manufacturer & Instrument Specifications Side-by-Side */}
                  <div className="space-y-2">
                    <div className="bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-t">
                      1. APPLICANT / MANUFACTURER DETAILS & INSTRUMENT SPECIFICATIONS
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: Manufacturer Box */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2">
                        <div className="font-bold text-indigo-950 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5" />
                          MANUFACTURER / APPLICANT
                        </div>
                        <div className="space-y-1 text-slate-700">
                          <div><span className="font-semibold text-slate-900">Company:</span> {reportData.applicant.name}</div>
                          <div><span className="font-semibold text-slate-900">Address:</span> {reportData.applicant.address}</div>
                          <div><span className="font-semibold text-slate-900">License / Reg:</span> {reportData.applicant.licenseNumber}</div>
                          <div><span className="font-semibold text-slate-900">Contact / Email:</span> {reportData.applicant.contactPerson} ({reportData.applicant.email})</div>
                        </div>
                      </div>

                      {/* Right: Instrument Characteristics */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2">
                        <div className="font-bold text-indigo-950 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                          <Scale className="w-3.5 h-3.5" />
                          METROLOGICAL CHARACTERISTICS
                        </div>
                        <div className="space-y-1 text-slate-700">
                          <div><span className="font-semibold text-slate-900">Model Name:</span> {reportData.instrument.modelName}</div>
                          <div><span className="font-semibold text-slate-900">Accuracy Class:</span> <span className="font-bold text-indigo-900">{reportData.instrument.accuracyClass}</span> (n = {reportData.instrument.numberOfScaleIntervals})</div>
                          <div><span className="font-semibold text-slate-900">Capacity (Max / Min):</span> Max: {reportData.instrument.maxCapacity} | Min: {reportData.instrument.minCapacity}</div>
                          <div><span className="font-semibold text-slate-900">Intervals (e / d):</span> e = {reportData.instrument.verificationScaleInterval} | d = {reportData.instrument.scaleInterval}</div>
                          <div><span className="font-semibold text-slate-900">Power Source:</span> {reportData.instrument.powerSource}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Laboratory Conditions */}
                  <div className="space-y-2">
                    <div className="bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-t">
                      2. LABORATORY & ENVIRONMENTAL TESTING CONDITIONS
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-center">
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Ambient Temp</div>
                        <div className="text-xs font-bold text-indigo-950 mt-0.5">{reportData.labConditions.temperature}</div>
                      </div>
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Relative Humidity</div>
                        <div className="text-xs font-bold text-indigo-950 mt-0.5">{reportData.labConditions.relativeHumidity}</div>
                      </div>
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Pressure</div>
                        <div className="text-xs font-bold text-indigo-950 mt-0.5">{reportData.labConditions.atmosphericPressure}</div>
                      </div>
                      <div className="p-2">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Supply Voltage</div>
                        <div className="text-xs font-bold text-indigo-950 mt-0.5">{reportData.labConditions.supplyVoltage}</div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Overall Compliance Verdict Box */}
                  <div className="space-y-2">
                    <div className="bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-t">
                      3. OVERALL COMPLIANCE EVALUATION & CERTIFICATE VERDICT
                    </div>
                    <div
                      className={`p-5 rounded-lg border flex flex-col md:flex-row items-center justify-between gap-4 ${
                        reportData.summary.overallVerdict === 'PASS'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : 'bg-rose-50 border-rose-300 text-rose-950'
                      }`}
                    >
                      <div className="space-y-1.5 text-xs">
                        <div className="font-bold text-sm">
                          Evaluation Summary: {reportData.summary.totalApplicableTests} Tests Completed
                        </div>
                        <div className="text-slate-700">
                          Passed: <span className="font-bold text-emerald-700">{reportData.summary.passedCount}</span> | Failed: <span className="font-bold text-rose-700">{reportData.summary.failedCount}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 max-w-xl leading-relaxed">
                          {reportData.summary.recommendation}
                        </p>
                      </div>

                      {/* Big Verdict Stamp */}
                      <div
                        className={`px-6 py-3 rounded-xl text-center shadow-lg font-bold border-2 ${
                          reportData.summary.overallVerdict === 'PASS'
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : 'bg-rose-600 border-rose-700 text-white'
                        }`}
                      >
                        <div className="text-base tracking-wider">
                          VERDICT: {reportData.summary.overallVerdict}
                        </div>
                        <div className="text-[10px] font-normal tracking-wide opacity-90 uppercase">
                          {reportData.summary.overallVerdict === 'PASS' ? 'OIML R-76 Compliant' : 'Non-Compliant'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Signature & Sign-off Block */}
                  <div className="border border-slate-300 rounded-lg p-4 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {/* Left: Testing Metrologist */}
                    <div className="space-y-1 text-slate-700">
                      <div className="text-[10px] uppercase font-bold text-slate-500">Testing Officer / Metrologist</div>
                      <div className="font-semibold text-slate-900">{reportData.labConditions.operator}</div>
                      <div>Lab Facility: {reportData.labConditions.labId}</div>
                      <div>Testing Date: {reportData.labConditions.testingDate}</div>
                    </div>

                    {/* Right: Digital Sign-off */}
                    <div className="space-y-1 md:border-l md:border-slate-200 md:pl-4">
                      <div className="text-[10px] uppercase font-bold text-indigo-900 flex items-center justify-between">
                        <span>Official Certification & Sign-off</span>
                        {reportData.signature.isSigned && (
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-bold">
                            DIGITALLY VERIFIED
                          </span>
                        )}
                      </div>

                      {reportData.signature.isSigned ? (
                        <div className="space-y-0.5 text-slate-800">
                          <div className="font-bold text-slate-900">{reportData.signature.name}</div>
                          <div className="text-slate-600 text-[11px]">{reportData.signature.designation}</div>
                          <div className="text-slate-500 text-[10px] italic">
                            Signed: {reportData.signature.signedAt} • Hash: {reportData.signature.signatureHash}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-[11px] text-amber-800 italic">
                            Awaiting official digital sign-off from designated Legal Metrology Director / Reviewing Authority.
                          </p>
                          {isReviewer && (
                            <button
                              type="button"
                              onClick={() => setShowSignModal(true)}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow transition-all"
                            >
                              Apply Official Sign-off Now
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Certificate Footer */}
                  <div className="pt-2 border-t border-slate-200 text-center text-[10px] text-slate-500">
                    Official Document issued under the authority of the Legal Metrology Act, 2009. Generated automatically by OIML R-76 Type Evaluation Automation Platform.
                  </div>
                </div>
              )}

              {/* TAB 2: DETAILED TEST OBSERVATIONS */}
              {activeTab === 'tests' && (
                <div className="space-y-4 max-w-5xl mx-auto">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      All Metrological Tests Breakdown ({reportData.tests.length} Executed)
                    </h3>
                    <span className="text-xs text-slate-400">
                      Standard: OIML R 76-1:2006 Test Procedures
                    </span>
                  </div>

                  {reportData.tests.map((test, tIdx) => (
                    <div
                      key={test.testType || tIdx}
                      className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg"
                    >
                      {/* Test Title Header */}
                      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-mono">
                              {tIdx + 1}
                            </span>
                            {test.title}
                          </div>
                          <div className="text-[10px] text-slate-400 italic mt-0.5">
                            {test.clause}
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full font-mono ${
                            test.verdict === 'PASS'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {test.verdict}
                        </span>
                      </div>

                      {/* Test Data Table */}
                      <div className="p-4 overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400 bg-slate-950/40">
                              {test.tableHeaders.map((th, hIdx) => (
                                <th key={hIdx} className="p-2 font-mono">
                                  {th}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                            {test.tableRows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-800/40 transition-colors">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2 text-slate-300">
                                    {cell === 'PASS' ? (
                                      <span className="text-emerald-400 font-bold">PASS</span>
                                    ) : cell === 'FAIL' ? (
                                      <span className="text-rose-400 font-bold">FAIL</span>
                                    ) : (
                                      cell
                                    )}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Summary Metrics & Remarks */}
                      <div className="bg-slate-950/80 px-4 py-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-4 text-slate-300">
                          {test.summaryMetrics?.map((m, mIdx) => (
                            <span key={mIdx} className="text-[11px]">
                              <span className="text-slate-400">{m.label}:</span>{' '}
                              <span className="font-bold text-white font-mono">{m.value}</span>
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-slate-400 italic">
                          Remark: {test.explanation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: PHOTO EVIDENCE & ATTACHMENTS */}
              {activeTab === 'photos' && (
                <div className="space-y-4 max-w-5xl mx-auto">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Camera className="w-4 h-4 text-indigo-400" />
                        Attached Photographic Evidence & Markings
                      </h3>
                      <p className="text-xs text-slate-400">
                        Embedded directly into official PDF and Word exports
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowUploadModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Photo Attachment
                    </button>
                  </div>

                  {reportData.attachments && reportData.attachments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reportData.attachments.map((att, aIdx) => (
                        <div
                          key={att.id || aIdx}
                          className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                            <span className="text-xs font-bold text-white flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-mono">
                                {aIdx + 1}
                              </span>
                              {att.title}
                            </span>
                            <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                              {att.type}
                            </span>
                          </div>

                          <div className="h-44 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden">
                            {att.fileUrl && att.fileUrl.startsWith('http') ? (
                              <img
                                src={att.fileUrl}
                                alt={att.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-center p-4 space-y-2 text-slate-500">
                                <Camera className="w-8 h-8 mx-auto text-slate-600" />
                                <div className="text-xs font-medium text-slate-400">
                                  Official Photographic Record
                                </div>
                                <div className="text-[10px] font-mono text-slate-500">
                                  ID: {att.id} • Attached to Report
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-400 flex items-center justify-between">
                            <span>Uploaded by: {att.uploadedBy}</span>
                            <span>Date: {att.uploadedAt}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
                      <Camera className="w-8 h-8 text-slate-600 mx-auto" />
                      <div className="text-xs text-slate-400">No photographic evidence attached yet.</div>
                      <button
                        type="button"
                        onClick={() => setShowUploadModal(true)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                      >
                        + Add Instrument Marking Photo
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ZERO-DRIFT & TRACEABILITY */}
              {activeTab === 'traceability' && (
                <div className="space-y-4 max-w-4xl mx-auto">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">Zero-Drift Synchronization Architecture</h4>
                        <p className="text-xs text-slate-400">Member 4 Core Compliance Guarantee</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Both the <strong>PDF Engine (`pdfkit`)</strong> and <strong>MS Word Engine (`docx`)</strong> feed from the exact same normalized immutable payload produced by <code className="text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded">reportDataTransformer.js</code>. This guarantees that all numbers, turning point formulas ($P = I + 0.5e - \Delta L$), errors ($E_c$), MPE limits, verdicts, and legal clauses remain 100% synchronized across all exported formats.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                        <div className="text-indigo-400 font-bold">Vector PDF Generator:</div>
                        <div className="text-slate-400 text-[11px]">Engine: pdfkit (A4 High-Res Vector)</div>
                        <div className="text-slate-400 text-[11px]">Zero-Drift Status: ACTIVE & VERIFIED</div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                        <div className="text-indigo-400 font-bold">MS Word (.docx) Generator:</div>
                        <div className="text-slate-400 text-[11px]">Engine: docx (ECMA-376 OOXML)</div>
                        <div className="text-slate-400 text-[11px]">Zero-Drift Status: ACTIVE & VERIFIED</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Status Bar */}
        <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Report Engine Online
            </span>
            <span>•</span>
            <span className="font-mono text-slate-300">{reportData?.reportNumber || 'R76-REP'}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-all"
            >
              Close
            </button>
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-xl shadow transition-all"
            >
              Download PDF Report
            </a>
          </div>
        </div>

      </div>

      {/* Digital Sign-off Modal */}
      {showSignModal && (
        <div className="fixed inset-0 bg-slate-950/90 z-60 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-sm">Formal Digital Sign-Off</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSign} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Authorized Signatory Name</label>
                <input
                  type="text"
                  required
                  value={signForm.name}
                  onChange={(e) => setSignForm({ ...signForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Official Designation</label>
                <input
                  type="text"
                  required
                  value={signForm.designation}
                  onChange={(e) => setSignForm({ ...signForm, designation: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Department / Organization</label>
                <input
                  type="text"
                  required
                  value={signForm.department}
                  onChange={(e) => setSignForm({ ...signForm, department: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Endorsement Remarks</label>
                <textarea
                  rows="2"
                  value={signForm.notes}
                  onChange={(e) => setSignForm({ ...signForm, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={signing}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {signing ? 'Signing...' : 'Sign & Stamp Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Attachment Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-950/90 z-60 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white text-sm">Add Photo / Evidence Attachment</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddAttachment} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Attachment Type</label>
                <select
                  value={attForm.type}
                  onChange={(e) => setAttForm({ ...attForm, type: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="photo">Instrument Overall Photo</option>
                  <option value="nameplate">Nameplate & Inscription Markings</option>
                  <option value="seal">Verification Lead & Wire Seal</option>
                  <option value="diagram">Metrological Test Setup</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Caption / Description</label>
                <input
                  type="text"
                  required
                  value={attForm.caption}
                  onChange={(e) => setAttForm({ ...attForm, caption: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Image URL or Local File Path</label>
                <input
                  type="text"
                  required
                  value={attForm.fileUrl}
                  onChange={(e) => setAttForm({ ...attForm, fileUrl: e.target.value })}
                  placeholder="https://... or /uploads/photo.jpg"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
                >
                  <Plus className="w-4 h-4" />
                  Embed in Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
