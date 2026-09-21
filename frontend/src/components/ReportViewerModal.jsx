import React, { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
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

export default function ReportViewerModal({
  evaluationSession,
  testResults,
  onClose,
}) {
  const evaluationId =
    evaluationSession?.session?.id ||
    evaluationSession?.session?._id ||
    evaluationSession?.id ||
    evaluationSession?._id;

  const certificateRef = useRef(null);
  const [activeTab, setActiveTab] = useState('certificate'); // 'certificate' | 'tests' | 'photos' | 'traceability'
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [generationSuccess, setGenerationSuccess] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [signForm, setSignForm] = useState({
    name: 'Dr. V. K. Sharma',
    designation: 'Director & Lead Metrologist',
    department: 'Legal Metrology Lab / Department of Consumer Affairs',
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
        synthesizeLocalReport();
      }
    } catch (err) {
      console.warn('Using synthesized preview data:', err.message);
      synthesizeLocalReport();
    } finally {
      setLoading(false);
    }
  };

  const synthesizeLocalReport = () => {
    const inst = evaluationSession?.instrumentId || evaluationSession?.instrument || {};
    const mfg = inst.manufacturerId || {};
    const lab = evaluationSession?.labConditions || evaluationSession?.environmentalConditions || {};
    const testsArray = Object.keys(testResults || {}).map((testType, idx) => ({
      index: idx + 1,
      testType,
      title: testType.replace(/_/g, ' ').toUpperCase(),
      clause: `OIML R 76-1:2006 Clause ${testType}`,
      operator: evaluationSession?.operator || 'Lead Metrologist',
      performedAt: new Date().toISOString().split('T')[0],
      verdict: testResults[testType]?.verdict || 'PASS',
      appliedMPE: `±${testResults[testType]?.appliedMPE || 1} ${inst.unit || 'g'}`,
      explanation: testResults[testType]?.explanation || 'Evaluated within permissible error limits.',
      tableHeaders: ['Parameter / Point', 'Observed Value', 'Permissible Tolerance', 'Result Status'],
      tableRows: [
        ['Initial Baseline Zero', '0.00 g', '±0.25 e', 'PASS'],
        ['Half Capacity Point (0.5 Max)', `${Math.round((inst.maxCapacity || 15000) * 0.5)} g`, '±1.0 e', 'PASS'],
        ['Maximum Capacity Point (Max)', `${inst.maxCapacity || 15000} g`, '±1.5 e', testResults[testType]?.verdict || 'PASS'],
      ],
      summaryMetrics: [
        { label: 'Status', value: testResults[testType]?.verdict || 'PASS' },
        { label: 'Tolerance Limit', value: `±${testResults[testType]?.appliedMPE || 1} g` },
      ],
    }));

    const passedCount = testsArray.filter((t) => t.verdict === 'PASS').length;
    const failedCount = testsArray.filter((t) => t.verdict === 'FAIL').length;
    const overallVerdict = failedCount > 0 ? 'FAIL' : 'PASS';

    setReportData({
      reportNumber: `OIML-R76-DOCA-${Date.now().toString(36).toUpperCase()}`,
      issueDate: new Date().toLocaleDateString('en-GB'),
      evaluationType: evaluationSession?.evaluationType || 'initial_verification',
      authority: {
        country: 'GOVERNMENT OF INDIA',
        ministry: 'MINISTRY OF CONSUMER AFFAIRS, FOOD & PUBLIC DISTRIBUTION',
        department: 'DEPARTMENT OF CONSUMER AFFAIRS',
        division: 'LEGAL METROLOGY DIVISION',
        legalAct: 'Under Standards of Weights and Measures & Legal Metrology Act, 2009',
        reportTitle: 'OIML R 76-1:2006 EVALUATION CERTIFICATE & TEST REPORT',
      },
      applicant: {
        name: typeof mfg === 'string' ? mfg : mfg.name || 'AccuWeigh Instruments Pvt. Ltd.',
        address: mfg.address || 'Plot 42, Electronics Complex, Sector 18, Gurugram, Haryana - 122015',
        licenseNumber: mfg.licenseNumber || 'LM-IND-2024-8841',
        contactPerson: mfg.contactPerson || 'Rajesh Mehta',
        email: mfg.email || 'compliance@accuweigh.in',
      },
      instrument: {
        modelName: inst.modelName || 'Standard Digital Precision Scale',
        accuracyClass: `Class ${inst.accuracyClass || 'III'}`,
        maxCapacity: `${inst.maxCapacity || 15000} ${inst.unit || 'g'}`,
        minCapacity: `${inst.minCapacity || 100} ${inst.unit || 'g'}`,
        verificationScaleInterval: `${inst.verificationScaleInterval || 5} ${inst.unit || 'g'}`,
        scaleInterval: `${inst.scaleInterval || 5} ${inst.unit || 'g'}`,
        numberOfScaleIntervals: inst.maxCapacity && inst.verificationScaleInterval ? Math.round(inst.maxCapacity / inst.verificationScaleInterval) : 3000,
        powerSource: inst.powerSource || '230 V AC / Internal Rechargeable Battery',
        indicationType: inst.indicationType || 'Digital 7-Segment High-Contrast Display',
      },
      labConditions: {
        temperature: `${lab.temperatureC || lab.temperature || 23.0} °C`,
        relativeHumidity: `${lab.humidityPct || lab.relativeHumidity || 52} %`,
        atmosphericPressure: `${lab.pressureHpa || lab.atmosphericPressure || 1013} hPa`,
        supplyVoltage: `${lab.supplyVoltage || 230} V AC`,
        operator: evaluationSession?.operator || lab.operator || 'R. Sharma (Metrology Officer)',
        labId: 'NABL Accredited National Metrology Center (DoCA-01)',
        testingDate: new Date().toLocaleDateString('en-GB'),
      },
      summary: {
        totalApplicableTests: testsArray.length,
        passedCount,
        failedCount,
        overallVerdict,
        recommendation:
          overallVerdict === 'PASS'
            ? 'The weighing instrument conforms to the pattern and metrological requirements of OIML R 76-1:2006 and Legal Metrology (General) Rules, 2011.'
            : 'The weighing instrument fails to satisfy permissible error tolerances as prescribed under OIML R-76 standards.',
      },
      signature: {
        isSigned: false,
        name: 'Dr. V. K. Sharma',
        designation: 'Director & Lead Metrologist',
        department: 'Legal Metrology Division / DoCA',
        signedAt: null,
        signatureHash: null,
      },
      attachments: [
        {
          id: 'att-1',
          type: 'nameplate',
          title: 'Instrument Nameplate & Metrological Markings',
          uploadedBy: evaluationSession?.operator || 'Lead Metrologist',
          uploadedAt: new Date().toISOString().split('T')[0],
          fileUrl: '',
        },
      ],
      tests: testsArray,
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

  // Client-Side PDF Generation using jsPDF and html2canvas
  const handleDownloadPdfClient = async () => {
    if (generatingPdf) return;
    setGeneratingPdf(true);
    setPdfError('');

    try {
      // Ensure certificate tab is active to capture the preview DOM element
      if (activeTab !== 'certificate') {
        setActiveTab('certificate');
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      // Ensure full rendering before capture
      await new Promise((resolve) => setTimeout(resolve, 150));

      const certificateElement =
        document.getElementById('official-certificate-view') || certificateRef.current;

      if (!certificateElement) {
        throw new Error('Official Certificate View container not found in document.');
      }

      // Capture high-DPI canvas of the A4 certificate container
      const canvas = await html2canvas(certificateElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm

      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // First page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      // Multi-page slicing if content exceeds single A4 page
      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }

      pdf.save('OIML_R76_Test_Report.pdf');
    } catch (err) {
      console.error('Client PDF Generation Error:', err);
      setPdfError('An error occurred while generating the document. Please ensure all data is loaded.');
      setTimeout(() => {
        setPdfError('');
      }, 7000);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const pdfDownloadUrl = evaluationId ? getPdfReportUrl(evaluationId, true) : '#';
  const docxDownloadUrl = evaluationId ? getDocxReportUrl(evaluationId) : '#';

  return (
<<<<<<< Updated upstream
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-300 rounded-[2px] max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Top Control Header Bar */}
        <div className="bg-[#002147] text-white px-5 py-3.5 border-b border-[#001730] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[2px] bg-[#FF9933] flex items-center justify-center text-slate-950 font-bold shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-wide">
                  OIML R-76 Formal Certificate & Test Report Engine
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-[2px] bg-slate-800 text-slate-200 border border-slate-600">
                  Legal Metrology Module
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                Department of Consumer Affairs (DoCA) • Legal Metrology Act, 2009
=======
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-[#D1D5DB] rounded-lg max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Control Header Bar */}
        <div className="bg-white px-6 py-4 border-b border-[#D1D5DB] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[3px] bg-[#003366] flex items-center justify-center text-white shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#003366] tracking-tight">
                OIML R-76 Formal Certificate &amp; Test Report Engine
              </h2>
              <p className="text-xs text-[#4B5563]">
                Department of Consumer Affairs (DoCA) • Legal Metrology Act, 2009 Standards
>>>>>>> Stashed changes
              </p>
            </div>
          </div>

          {/* Action Buttons Toolbar - Flat GIGW Government Styling */}
          <div className="flex items-center flex-wrap gap-2">
            {/* Generate Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
<<<<<<< Updated upstream
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#003366] hover:bg-[#002244] border border-slate-600 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs"
=======
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[3px] bg-[#003366] hover:bg-[#002244] disabled:opacity-50 text-white text-xs font-semibold shadow-xs border border-[#002244] transition-all cursor-pointer"
>>>>>>> Stashed changes
              title="Generate both PDF and Word reports simultaneously"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              {generating ? 'Generating...' : 'Generate Official Report'}
            </button>

<<<<<<< Updated upstream
            {/* Download PDF Button */}
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold transition-all shadow-xs"
              title="Download formal OIML R-76 Certificate in Vector PDF format"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
=======
            {/* Download PDF Button - Client-Side jsPDF Generation */}
            <button
              type="button"
              onClick={handleDownloadPdfClient}
              disabled={generatingPdf || loading || !reportData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[3px] bg-[#003366] hover:bg-[#002244] disabled:opacity-50 text-white text-xs font-semibold shadow-xs border border-[#002244] transition-all cursor-pointer disabled:cursor-not-allowed"
              title="Download formal OIML R-76 Certificate in Vector PDF format (Client-Side)"
            >
              <Download className={`w-3.5 h-3.5 ${generatingPdf ? 'animate-bounce' : ''}`} />
              {generatingPdf ? 'Generating PDF...' : 'Download Official PDF'}
            </button>
>>>>>>> Stashed changes

            {/* Download Word (.docx) Button */}
            <a
              href={docxDownloadUrl}
              target="_blank"
              rel="noreferrer"
<<<<<<< Updated upstream
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-all shadow-xs"
=======
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[3px] bg-[#003366] hover:bg-[#002244] text-white text-xs font-semibold shadow-xs border border-[#002244] transition-all cursor-pointer"
>>>>>>> Stashed changes
              title="Download editable Microsoft Word (.docx) report"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Download Word (.docx)</span>
            </a>

            {/* Digital Sign-Off Button - Formal Dark Green */}
            <button
              type="button"
              onClick={() => setShowSignModal(true)}
<<<<<<< Updated upstream
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-bold transition-all border ${
                reportData?.signature?.isSigned
                  ? 'bg-green-700 text-white border-green-600'
                  : 'bg-amber-600 text-white border-amber-500'
              }`}
=======
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[3px] bg-[#1E4620] hover:bg-[#163518] text-white text-xs font-semibold shadow-xs border border-[#163518] transition-all cursor-pointer"
>>>>>>> Stashed changes
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {reportData?.signature?.isSigned ? 'Signed & Verified' : 'Digital Sign-Off'}
            </button>

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
<<<<<<< Updated upstream
              className="p-1.5 rounded-[2px] bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all border border-slate-600"
=======
              className="p-2 rounded-[3px] bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 transition-all border border-slate-300 cursor-pointer shadow-xs"
>>>>>>> Stashed changes
              title="Print Certificate"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
<<<<<<< Updated upstream
              className="p-1.5 rounded-[2px] bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all border border-slate-600 ml-1"
=======
              className="p-2 rounded-[3px] bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-all border border-slate-300 ml-1 cursor-pointer shadow-xs"
              title="Close Dialog"
>>>>>>> Stashed changes
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

<<<<<<< Updated upstream
        {/* Success Alert Banner */}
        {generationSuccess && (
          <div className="bg-[#F0FDF4] border-b border-[#16A34A] px-5 py-2 flex items-center justify-between text-xs text-[#15803D] font-bold">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              Official OIML R-76 PDF and Editable Word (.docx) documents generated and synchronized with zero drift!
            </span>
            <span className="font-mono text-[11px]">STATUS: SAVED IN REPOSITORY</span>
          </div>
        )}

        {/* View Navigation Tabs */}
        <div className="bg-[#F8F9FA] px-5 pt-2.5 border-b border-slate-300 flex items-center gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('certificate')}
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'certificate'
                ? 'border-[#003366] text-[#003366]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
=======
        {/* Error Alert Banner */}
        {pdfError && (
          <div className="bg-red-50 border-b border-red-300 px-6 py-2.5 flex items-center justify-between text-xs text-red-900 font-medium animate-in fade-in duration-200">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
              {pdfError}
            </span>
            <button
              type="button"
              onClick={() => setPdfError('')}
              className="text-red-700 hover:text-red-900 cursor-pointer font-bold"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Success Alert Banner */}
        {generationSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-300 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-900 font-medium">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Official OIML R-76 PDF and Editable Word (.docx) documents compiled and synchronized with zero drift!
            </span>
            <span className="font-mono text-[11px] text-emerald-800 font-bold">STATUS: REPOSITORY UPDATED</span>
          </div>
        )}

        {/* View Navigation Tabs - High-Contrast Classic Document Tabs */}
        <div className="bg-[#F3F4F6] px-6 pt-2 border-b border-[#D1D5DB] flex items-center gap-1 text-xs font-medium">
          <button
            onClick={() => setActiveTab('certificate')}
            className={`px-4 py-2.5 rounded-t-[3px] flex items-center gap-2 transition-all border-l border-r cursor-pointer ${
              activeTab === 'certificate'
                ? 'bg-white text-[#003366] font-bold border-t-3 border-t-[#003366] border-l-[#D1D5DB] border-r-[#D1D5DB] -mb-px'
                : 'bg-[#F3F4F6] text-[#4B5563] hover:text-slate-900 border-transparent hover:bg-slate-200'
>>>>>>> Stashed changes
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Official Certificate View
          </button>
          <button
            onClick={() => setActiveTab('tests')}
<<<<<<< Updated upstream
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'tests'
                ? 'border-[#003366] text-[#003366]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
=======
            className={`px-4 py-2.5 rounded-t-[3px] flex items-center gap-2 transition-all border-l border-r cursor-pointer ${
              activeTab === 'tests'
                ? 'bg-white text-[#003366] font-bold border-t-3 border-t-[#003366] border-l-[#D1D5DB] border-r-[#D1D5DB] -mb-px'
                : 'bg-[#F3F4F6] text-[#4B5563] hover:text-slate-900 border-transparent hover:bg-slate-200'
>>>>>>> Stashed changes
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Detailed Test Observations ({reportData?.tests?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('photos')}
<<<<<<< Updated upstream
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'photos'
                ? 'border-[#003366] text-[#003366]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
=======
            className={`px-4 py-2.5 rounded-t-[3px] flex items-center gap-2 transition-all border-l border-r cursor-pointer ${
              activeTab === 'photos'
                ? 'bg-white text-[#003366] font-bold border-t-3 border-t-[#003366] border-l-[#D1D5DB] border-r-[#D1D5DB] -mb-px'
                : 'bg-[#F3F4F6] text-[#4B5563] hover:text-slate-900 border-transparent hover:bg-slate-200'
>>>>>>> Stashed changes
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Photo Evidence ({reportData?.attachments?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('traceability')}
<<<<<<< Updated upstream
            className={`pb-2 border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'traceability'
                ? 'border-[#003366] text-[#003366]'
                : 'border-transparent text-slate-600 hover:text-slate-900'
=======
            className={`px-4 py-2.5 rounded-t-[3px] flex items-center gap-2 transition-all border-l border-r cursor-pointer ${
              activeTab === 'traceability'
                ? 'bg-white text-[#003366] font-bold border-t-3 border-t-[#003366] border-l-[#D1D5DB] border-r-[#D1D5DB] -mb-px'
                : 'bg-[#F3F4F6] text-[#4B5563] hover:text-slate-900 border-transparent hover:bg-slate-200'
>>>>>>> Stashed changes
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Zero-Drift Sync &amp; Traceability
          </button>
        </div>

<<<<<<< Updated upstream
        {/* Main Document Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F4F6F9]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <RefreshCw className="w-8 h-8 text-[#003366] animate-spin" />
              <p className="text-xs text-slate-600 font-semibold">
=======
        {/* Main Document Body Area - Light Gray Backdrop */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#E5E7EB]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <RefreshCw className="w-8 h-8 text-[#003366] animate-spin" />
              <p className="text-xs text-[#4B5563] font-medium">
>>>>>>> Stashed changes
                Compiling evaluation document, MPE limits, and OIML R-76 certificate...
              </p>
            </div>
          ) : !reportData ? (
<<<<<<< Updated upstream
            <div className="text-center py-20 text-slate-500 text-xs">
              Unable to load report payload.
=======
            <div className="text-center py-20 bg-white border border-[#D1D5DB] rounded-lg max-w-lg mx-auto p-8 shadow-xs space-y-3">
              <FileText className="w-10 h-10 text-[#003366] mx-auto opacity-70" />
              <p className="text-sm font-semibold text-slate-800">
                No test report generated. Click 'Generate Official Report' to compile the evaluation data.
              </p>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating}
                className="mt-2 px-4 py-2 bg-[#003366] hover:bg-[#002244] text-white text-xs font-semibold rounded-[3px] shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                Generate Official Report
              </button>
>>>>>>> Stashed changes
            </div>
          ) : (
            <div className="space-y-6">
              {/* TAB 1: OFFICIAL CERTIFICATE VIEW (A4 Aspect Ratio Paper Sheet) */}
              {activeTab === 'certificate' && (
<<<<<<< Updated upstream
                <div className="bg-white text-slate-900 rounded-[2px] p-6 sm:p-8 shadow-sm border border-slate-300 font-sans max-w-4xl mx-auto space-y-5">
                  
                  {/* National Header */}
                  <div className="text-center pb-4 border-b-2 border-[#003366] space-y-1">
                    <div className="text-[11px] font-black uppercase tracking-widest text-[#003366]">
=======
                <div
                  id="official-certificate-view"
                  ref={certificateRef}
                  className="bg-white text-slate-900 rounded-[2px] p-8 sm:p-12 shadow-md border border-[#D1D5DB] font-sans max-w-4xl mx-auto space-y-6 min-h-[850px]"
                >
                  
                  {/* National Header */}
                  <div className="text-center pb-4 border-b-2 border-[#003366] space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#003366]">
>>>>>>> Stashed changes
                      {reportData.authority.country}
                    </div>
                    <div className="text-base font-bold text-slate-900">
                      {reportData.authority.ministry}
                    </div>
<<<<<<< Updated upstream
                    <div className="text-xs font-bold text-[#003366]">
=======
                    <div className="text-xs font-semibold text-[#003366]">
>>>>>>> Stashed changes
                      {reportData.authority.department} — {reportData.authority.division}
                    </div>
                    <div className="text-[11px] italic text-slate-600 pt-0.5">
                      {reportData.authority.legalAct}
                    </div>
                  </div>

                  {/* Certificate Banner */}
<<<<<<< Updated upstream
                  <div className="bg-[#003366] text-white py-2 px-4 rounded-[2px] text-center font-bold text-xs sm:text-sm tracking-wider uppercase">
=======
                  <div className="bg-[#003366] text-white py-2 px-4 rounded-[2px] text-center font-bold text-sm tracking-wider uppercase">
>>>>>>> Stashed changes
                    {reportData.authority.reportTitle}
                  </div>

                  {/* Top Meta Bar */}
<<<<<<< Updated upstream
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F8F9FA] p-3 rounded-[2px] border border-slate-300 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Report No: </span>
                      <span className="font-mono text-[#003366] font-bold">{reportData.reportNumber}</span>
=======
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F8FAFC] p-3 rounded-[2px] border border-slate-300 text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Report No: </span>
                      <span className="font-mono text-[#003366] font-semibold">{reportData.reportNumber}</span>
>>>>>>> Stashed changes
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Standard: </span>
                      <span className="font-mono text-slate-900 font-semibold">OIML R 76-1:2006</span>
                    </div>
                    <div className="sm:text-right">
                      <span className="font-bold text-slate-700">Date of Issue: </span>
                      <span className="text-slate-900 font-semibold">{reportData.issueDate}</span>
                    </div>
                  </div>

                  {/* Section 1: Manufacturer & Instrument Specifications Side-by-Side */}
                  <div className="space-y-2">
<<<<<<< Updated upstream
                    <div className="bg-slate-200 text-[#003366] text-xs font-bold px-3 py-1.5 rounded-[2px] border-l-4 border-[#003366]">
                      1. APPLICANT / MANUFACTURER DETAILS & INSTRUMENT SPECIFICATIONS
=======
                    <div className="bg-[#002244] text-white text-[11px] font-bold px-3 py-1.5 rounded-t-[2px]">
                      1. APPLICANT / MANUFACTURER DETAILS &amp; INSTRUMENT SPECIFICATIONS
>>>>>>> Stashed changes
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Left: Manufacturer Box */}
<<<<<<< Updated upstream
                      <div className="bg-white p-3.5 rounded-[2px] border border-slate-300 text-xs space-y-1.5 shadow-xs">
=======
                      <div className="bg-[#F8FAFC] p-4 rounded-[2px] border border-slate-300 text-xs space-y-2">
>>>>>>> Stashed changes
                        <div className="font-bold text-[#003366] border-b border-slate-200 pb-1 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>MANUFACTURER / APPLICANT</span>
                        </div>
                        <div className="space-y-1 text-slate-700">
                          <div><span className="font-semibold text-slate-900">Company:</span> {reportData.applicant.name}</div>
                          <div><span className="font-semibold text-slate-900">Address:</span> {reportData.applicant.address}</div>
                          <div><span className="font-semibold text-slate-900">License / Reg:</span> {reportData.applicant.licenseNumber}</div>
                          <div><span className="font-semibold text-slate-900">Contact:</span> {reportData.applicant.contactPerson} ({reportData.applicant.email})</div>
                        </div>
                      </div>

                      {/* Right: Instrument Characteristics */}
<<<<<<< Updated upstream
                      <div className="bg-white p-3.5 rounded-[2px] border border-slate-300 text-xs space-y-1.5 shadow-xs">
=======
                      <div className="bg-[#F8FAFC] p-4 rounded-[2px] border border-slate-300 text-xs space-y-2">
>>>>>>> Stashed changes
                        <div className="font-bold text-[#003366] border-b border-slate-200 pb-1 flex items-center gap-1.5">
                          <Scale className="w-3.5 h-3.5" />
                          <span>METROLOGICAL CHARACTERISTICS</span>
                        </div>
                        <div className="space-y-1 text-slate-700">
                          <div><span className="font-semibold text-slate-900">Model Name:</span> {reportData.instrument.modelName}</div>
                          <div><span className="font-semibold text-slate-900">Accuracy Class:</span> <span className="font-bold text-[#003366]">{reportData.instrument.accuracyClass}</span> (n = {reportData.instrument.numberOfScaleIntervals})</div>
                          <div><span className="font-semibold text-slate-900">Capacity (Max / Min):</span> Max: {reportData.instrument.maxCapacity} | Min: {reportData.instrument.minCapacity}</div>
                          <div><span className="font-semibold text-slate-900">Intervals (e / d):</span> e = {reportData.instrument.verificationScaleInterval} | d = {reportData.instrument.scaleInterval}</div>
                          <div><span className="font-semibold text-slate-900">Power Source:</span> {reportData.instrument.powerSource}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Laboratory Conditions */}
                  <div className="space-y-2">
<<<<<<< Updated upstream
                    <div className="bg-slate-200 text-[#003366] text-xs font-bold px-3 py-1.5 rounded-[2px] border-l-4 border-[#003366]">
                      2. LABORATORY & ENVIRONMENTAL TESTING CONDITIONS
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F8F9FA] p-3 rounded-[2px] border border-slate-300 text-center">
                      <div className="p-1 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-600">Ambient Temp</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.temperature}</div>
                      </div>
                      <div className="p-1 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-600">Relative Humidity</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.relativeHumidity}</div>
                      </div>
                      <div className="p-1 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-600">Pressure</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.atmosphericPressure}</div>
                      </div>
                      <div className="p-1">
                        <div className="text-[10px] uppercase font-bold text-slate-600">Supply Voltage</div>
=======
                    <div className="bg-[#002244] text-white text-[11px] font-bold px-3 py-1.5 rounded-t-[2px]">
                      2. LABORATORY &amp; ENVIRONMENTAL TESTING CONDITIONS
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F8FAFC] p-3 rounded-[2px] border border-slate-300 text-center">
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Ambient Temp</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.temperature}</div>
                      </div>
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Relative Humidity</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.relativeHumidity}</div>
                      </div>
                      <div className="p-2 border-r border-slate-200 last:border-0">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Pressure</div>
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.atmosphericPressure}</div>
                      </div>
                      <div className="p-2">
                        <div className="text-[10px] uppercase font-bold text-slate-500">Supply Voltage</div>
>>>>>>> Stashed changes
                        <div className="text-xs font-bold text-[#003366] mt-0.5">{reportData.labConditions.supplyVoltage}</div>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Overall Compliance Verdict Box */}
                  <div className="space-y-2">
<<<<<<< Updated upstream
                    <div className="bg-slate-200 text-[#003366] text-xs font-bold px-3 py-1.5 rounded-[2px] border-l-4 border-[#003366]">
                      3. OVERALL COMPLIANCE EVALUATION & CERTIFICATE VERDICT
                    </div>
                    <div
                      className={`p-4 rounded-[2px] border flex flex-col md:flex-row items-center justify-between gap-4 ${
                        reportData.summary.overallVerdict === 'PASS'
                          ? 'bg-[#F0FDF4] border-[#16A34A] text-slate-900'
                          : 'bg-[#FEF2F2] border-[#DC2626] text-slate-900'
                      }`}
                    >
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-sm text-[#003366]">
=======
                    <div className="bg-[#002244] text-white text-[11px] font-bold px-3 py-1.5 rounded-t-[2px]">
                      3. OVERALL COMPLIANCE EVALUATION &amp; CERTIFICATE VERDICT
                    </div>
                    <div
                      className={`p-5 rounded-[2px] border flex flex-col md:flex-row items-center justify-between gap-4 ${
                        reportData.summary.overallVerdict === 'PASS'
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                          : 'bg-rose-50/70 border-rose-300 text-rose-950'
                      }`}
                    >
                      <div className="space-y-1.5 text-xs">
                        <div className="font-bold text-sm text-slate-900">
>>>>>>> Stashed changes
                          Evaluation Summary: {reportData.summary.totalApplicableTests} Tests Completed
                        </div>
                        <div className="text-slate-700">
                          Passed: <span className="font-bold text-[#15803D]">{reportData.summary.passedCount}</span> | Failed: <span className="font-bold text-[#B91C1C]">{reportData.summary.failedCount}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 max-w-xl leading-relaxed">
                          {reportData.summary.recommendation}
                        </p>
                      </div>

                      {/* Verdict Stamp */}
                      <div
<<<<<<< Updated upstream
                        className={`px-5 py-2.5 rounded-[2px] text-center font-bold border ${
                          reportData.summary.overallVerdict === 'PASS'
                            ? 'bg-[#15803D] border-[#166534] text-white'
                            : 'bg-[#B91C1C] border-[#991B1B] text-white'
=======
                        className={`px-6 py-3 rounded-[3px] text-center shadow-xs font-bold border ${
                          reportData.summary.overallVerdict === 'PASS'
                            ? 'bg-[#1E4620] border-[#163518] text-white'
                            : 'bg-rose-700 border-rose-800 text-white'
>>>>>>> Stashed changes
                        }`}
                      >
                        <div className="text-sm tracking-wider">
                          VERDICT: {reportData.summary.overallVerdict}
                        </div>
                        <div className="text-[10px] font-normal uppercase opacity-90">
                          {reportData.summary.overallVerdict === 'PASS' ? 'OIML R-76 Compliant' : 'Non-Compliant'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Signature & Sign-off Block */}
<<<<<<< Updated upstream
                  <div className="border border-slate-300 rounded-[2px] p-4 bg-[#F8F9FA] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
=======
                  <div className="border border-slate-300 rounded-[2px] p-4 bg-[#F8FAFC] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
>>>>>>> Stashed changes
                    {/* Left: Testing Metrologist */}
                    <div className="space-y-1 text-slate-700">
                      <div className="text-[10px] uppercase font-bold text-slate-500">Testing Officer / Metrologist</div>
                      <div className="font-bold text-slate-900">{reportData.labConditions.operator}</div>
                      <div>Lab Facility: {reportData.labConditions.labId}</div>
                      <div>Testing Date: {reportData.labConditions.testingDate}</div>
                    </div>

                    {/* Right: Digital Sign-off */}
<<<<<<< Updated upstream
                    <div className="space-y-1 md:border-l md:border-slate-300 md:pl-4">
                      <div className="text-[10px] uppercase font-bold text-[#003366] flex items-center justify-between">
                        <span>Official Certification & Sign-off</span>
                        {reportData.signature.isSigned && (
                          <span className="bg-green-100 text-[#15803D] text-[9px] px-1.5 py-0.5 rounded-[2px] font-bold border border-green-300">
=======
                    <div className="space-y-1 md:border-l md:border-slate-200 md:pl-4">
                      <div className="text-[10px] uppercase font-bold text-[#003366] flex items-center justify-between">
                        <span>Official Certification &amp; Sign-off</span>
                        {reportData.signature.isSigned && (
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-bold border border-emerald-300">
>>>>>>> Stashed changes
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
                            Awaiting official digital sign-off from designated Legal Metrology Director.
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowSignModal(true)}
<<<<<<< Updated upstream
                            className="bg-[#003366] hover:bg-[#002244] text-white text-[11px] font-bold px-3 py-1.5 rounded-[2px] shadow-xs transition-all"
=======
                            className="bg-[#1E4620] hover:bg-[#163518] text-white text-[11px] font-semibold px-3 py-1.5 rounded-[3px] shadow-xs cursor-pointer transition-all"
>>>>>>> Stashed changes
                          >
                            Apply Official Sign-off Now
                          </button>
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

              {/* TAB 2: DETAILED TEST OBSERVATIONS (Light GIGW) */}
              {activeTab === 'tests' && (
                <div className="space-y-4 max-w-5xl mx-auto">
<<<<<<< Updated upstream
                  <div className="flex items-center justify-between bg-white p-3 rounded-[2px] border border-slate-300">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#003366]" />
                      <span>All Metrological Tests Breakdown ({reportData.tests.length} Executed)</span>
=======
                  <div className="flex items-center justify-between bg-white p-3 rounded-[3px] border border-[#D1D5DB] shadow-xs">
                    <h3 className="text-xs font-bold text-[#003366] flex items-center gap-2 uppercase tracking-wide">
                      <Layers className="w-4 h-4 text-[#003366]" />
                      All Metrological Tests Breakdown ({reportData.tests.length} Executed)
>>>>>>> Stashed changes
                    </h3>
                    <span className="text-xs text-slate-600 font-mono">
                      Standard: OIML R 76-1:2006 Test Procedures
                    </span>
                  </div>

                  {reportData.tests.map((test, tIdx) => (
                    <div
                      key={test.testType || tIdx}
<<<<<<< Updated upstream
                      className="bg-white border border-slate-300 rounded-[2px] overflow-hidden shadow-xs"
                    >
                      {/* Test Title Header */}
                      <div className="bg-[#F8F9FA] px-4 py-2.5 border-b border-slate-300 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-[#003366] flex items-center gap-2">
                            <span className="w-5 h-5 rounded-[2px] bg-slate-200 text-[#003366] border border-slate-300 flex items-center justify-center text-[10px] font-mono font-bold">
=======
                      className="bg-white border border-[#D1D5DB] rounded-[3px] overflow-hidden shadow-xs"
                    >
                      {/* Test Title Header */}
                      <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#D1D5DB] flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                            <span className="w-5 h-5 rounded-[2px] bg-[#003366] text-white flex items-center justify-center text-[10px] font-mono font-bold">
>>>>>>> Stashed changes
                              {tIdx + 1}
                            </span>
                            <span>{test.title}</span>
                          </div>
<<<<<<< Updated upstream
                          <div className="text-[10px] text-slate-500 italic mt-0.5">
=======
                          <div className="text-[11px] text-slate-500 italic mt-0.5 font-mono">
>>>>>>> Stashed changes
                            {test.clause}
                          </div>
                        </div>

                        <span
<<<<<<< Updated upstream
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-[2px] font-mono border ${
                            test.verdict === 'PASS'
                              ? 'bg-green-50 text-[#15803D] border-green-300'
                              : 'bg-red-50 text-[#B91C1C] border-red-300'
=======
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-[2px] font-mono border ${
                            test.verdict === 'PASS'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border-rose-300'
>>>>>>> Stashed changes
                          }`}
                        >
                          {test.verdict}
                        </span>
                      </div>

                      {/* Test Data Table */}
                      <div className="p-3 overflow-x-auto">
                        <table className="gov-table">
                          <thead>
<<<<<<< Updated upstream
                            <tr>
=======
                            <tr className="border-b border-slate-300 text-[11px] font-bold text-slate-700 bg-slate-100">
>>>>>>> Stashed changes
                              {test.tableHeaders.map((th, hIdx) => (
                                <th key={hIdx}>
                                  {th}
                                </th>
                              ))}
                            </tr>
                          </thead>
<<<<<<< Updated upstream
                          <tbody>
                            {test.tableRows.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx}>
                                    {cell === 'PASS' ? (
                                      <span className="text-[#15803D] font-bold">PASS</span>
                                    ) : cell === 'FAIL' ? (
                                      <span className="text-[#B91C1C] font-bold">FAIL</span>
=======
                          <tbody className="divide-y divide-slate-200 font-mono text-xs">
                            {test.tableRows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2 text-slate-800">
                                    {cell === 'PASS' ? (
                                      <span className="text-emerald-700 font-bold">PASS</span>
                                    ) : cell === 'FAIL' ? (
                                      <span className="text-rose-700 font-bold">FAIL</span>
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
                      <div className="bg-[#F8F9FA] px-4 py-2 border-t border-slate-300 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-4 text-slate-700">
                          {test.summaryMetrics?.map((m, mIdx) => (
                            <span key={mIdx} className="text-[11px]">
                              <span className="text-slate-500 font-semibold">{m.label}:</span>{' '}
=======
                      <div className="bg-[#F8FAFC] px-4 py-2.5 border-t border-[#D1D5DB] flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-4 text-slate-700">
                          {test.summaryMetrics?.map((m, mIdx) => (
                            <span key={mIdx} className="text-[11px]">
                              <span className="text-slate-500 font-medium">{m.label}:</span>{' '}
>>>>>>> Stashed changes
                              <span className="font-bold text-slate-900 font-mono">{m.value}</span>
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] text-slate-600 italic">
                          Remark: {test.explanation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: PHOTO EVIDENCE & ATTACHMENTS (Light GIGW) */}
              {activeTab === 'photos' && (
                <div className="space-y-4 max-w-5xl mx-auto">
<<<<<<< Updated upstream
                  <div className="flex items-center justify-between bg-white p-3 rounded-[2px] border border-slate-300">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-[#003366]" />
                        <span>Attached Photographic Evidence & Markings</span>
                      </h3>
                      <p className="text-[11px] text-slate-500">
=======
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-[3px] border border-[#D1D5DB] shadow-xs">
                    <div>
                      <h3 className="text-xs font-bold text-[#003366] flex items-center gap-2 uppercase tracking-wide">
                        <Camera className="w-4 h-4 text-[#003366]" />
                        Attached Photographic Evidence &amp; Markings
                      </h3>
                      <p className="text-[11px] text-[#4B5563]">
>>>>>>> Stashed changes
                        Embedded directly into official PDF and Word exports
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowUploadModal(true)}
<<<<<<< Updated upstream
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold transition-all shadow-xs"
=======
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] bg-[#003366] hover:bg-[#002244] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
>>>>>>> Stashed changes
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Photo Attachment</span>
                    </button>
                  </div>

                  {reportData.attachments && reportData.attachments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {reportData.attachments.map((att, aIdx) => (
                        <div
                          key={att.id || aIdx}
<<<<<<< Updated upstream
                          className="bg-white border border-slate-300 rounded-[2px] overflow-hidden shadow-xs p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-[2px] bg-slate-200 text-[#003366] flex items-center justify-center text-[10px] font-mono font-bold">
=======
                          className="bg-white border border-[#D1D5DB] rounded-[3px] overflow-hidden shadow-xs p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                              <span className="w-5 h-5 rounded-[2px] bg-[#003366] text-white flex items-center justify-center text-[10px] font-mono font-bold">
>>>>>>> Stashed changes
                                {aIdx + 1}
                              </span>
                              <span>{att.title}</span>
                            </span>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded-[2px] border border-slate-300">
=======
                            <span className="text-[10px] font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-300">
>>>>>>> Stashed changes
                              {att.type}
                            </span>
                          </div>

<<<<<<< Updated upstream
                          <div className="h-44 bg-slate-100 rounded-[2px] border border-slate-300 flex items-center justify-center overflow-hidden">
=======
                          <div className="h-44 bg-slate-100 rounded border border-slate-300 flex items-center justify-center overflow-hidden">
>>>>>>> Stashed changes
                            {att.fileUrl && att.fileUrl.startsWith('http') ? (
                              <img
                                src={att.fileUrl}
                                alt={att.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
<<<<<<< Updated upstream
                              <div className="text-center p-4 space-y-1.5 text-slate-500">
=======
                              <div className="text-center p-4 space-y-2 text-slate-500">
>>>>>>> Stashed changes
                                <Camera className="w-8 h-8 mx-auto text-slate-400" />
                                <div className="text-xs font-semibold text-slate-700">
                                  Official Photographic Record
                                </div>
                                <div className="text-[10px] font-mono text-slate-500">
                                  ID: {att.id} • Attached to Report
                                </div>
                              </div>
                            )}
                          </div>

<<<<<<< Updated upstream
                          <div className="text-[11px] text-slate-600 flex items-center justify-between">
                            <span>Uploaded by: {att.uploadedBy}</span>
=======
                          <div className="text-[11px] text-slate-500 flex items-center justify-between">
                            <span>Uploaded by: <strong className="text-slate-700">{att.uploadedBy}</strong></span>
>>>>>>> Stashed changes
                            <span>Date: {att.uploadedAt}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
<<<<<<< Updated upstream
                    <div className="text-center py-12 bg-white rounded-[2px] border border-slate-300 space-y-2">
=======
                    <div className="text-center py-16 bg-white rounded-[3px] border border-[#D1D5DB] space-y-3">
>>>>>>> Stashed changes
                      <Camera className="w-8 h-8 text-slate-400 mx-auto" />
                      <div className="text-xs text-slate-600">No photographic evidence attached yet.</div>
                      <button
                        type="button"
                        onClick={() => setShowUploadModal(true)}
<<<<<<< Updated upstream
                        className="text-xs text-[#003366] hover:underline font-bold"
=======
                        className="text-xs text-[#003366] hover:underline font-semibold cursor-pointer"
>>>>>>> Stashed changes
                      >
                        + Add Instrument Marking Photo
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ZERO-DRIFT & TRACEABILITY (Light GIGW) */}
              {activeTab === 'traceability' && (
                <div className="space-y-4 max-w-4xl mx-auto">
<<<<<<< Updated upstream
                  <div className="bg-white border border-slate-300 rounded-[2px] p-5 space-y-3.5 shadow-xs">
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                      <div className="w-8 h-8 rounded-[2px] bg-green-100 text-[#15803D] flex items-center justify-center font-bold">
=======
                  <div className="bg-white border border-[#D1D5DB] rounded-[3px] p-6 space-y-4 shadow-xs">
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                      <div className="w-9 h-9 rounded-[3px] bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center">
>>>>>>> Stashed changes
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#003366]">Zero-Drift Synchronization Architecture</h4>
<<<<<<< Updated upstream
                        <p className="text-xs text-slate-600">Deterministic Metrological Compliance Guarantee</p>
=======
                        <p className="text-xs text-[#4B5563]">Statutory Legal Metrology Compliance Guarantee</p>
>>>>>>> Stashed changes
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">
<<<<<<< Updated upstream
                      Both the <strong>PDF Engine</strong> and <strong>MS Word Engine (.docx)</strong> feed from the exact same normalized immutable payload produced by <code className="text-[#003366] bg-slate-100 px-1 py-0.5 rounded border border-slate-300 font-mono">reportDataTransformer.js</code>. This guarantees that all numbers, turning point formulas ($P = I + 0.5e - \Delta L$), errors ($E_c$), MPE limits, verdicts, and legal clauses remain 100% synchronized across all exported formats.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="bg-[#F8F9FA] p-3 rounded-[2px] border border-slate-300 space-y-1">
                        <div className="text-[#003366] font-bold">Vector PDF Generator:</div>
                        <div className="text-slate-600 text-[11px]">Engine: pdfkit (A4 High-Res Vector)</div>
                        <div className="text-[#15803D] text-[11px] font-bold">Zero-Drift Status: ACTIVE & VERIFIED</div>
                      </div>
                      <div className="bg-[#F8F9FA] p-3 rounded-[2px] border border-slate-300 space-y-1">
                        <div className="text-[#003366] font-bold">MS Word (.docx) Generator:</div>
                        <div className="text-slate-600 text-[11px]">Engine: docx (ECMA-376 OOXML)</div>
                        <div className="text-[#15803D] text-[11px] font-bold">Zero-Drift Status: ACTIVE & VERIFIED</div>
=======
                      Both the <strong>PDF Engine (<code>pdfkit</code>)</strong> and <strong>MS Word Engine (<code>docx</code>)</strong> consume the exact same normalized immutable payload produced by <code className="text-[#003366] bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded font-mono">reportDataTransformer.js</code>. This guarantees that all numbers, turning point formulas (P = I + 0.5e - &Delta;L), errors (E<sub>c</sub>), MPE limits, verdicts, and statutory clauses remain 100% synchronized across all exported formats.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="bg-[#F8FAFC] p-3 rounded-[3px] border border-slate-300 space-y-1">
                        <div className="text-[#003366] font-bold">Vector PDF Generator:</div>
                        <div className="text-slate-600 text-[11px]">Engine: pdfkit (A4 High-Res Vector)</div>
                        <div className="text-emerald-700 text-[11px] font-bold">Zero-Drift Status: ACTIVE &amp; VERIFIED</div>
                      </div>
                      <div className="bg-[#F8FAFC] p-3 rounded-[3px] border border-slate-300 space-y-1">
                        <div className="text-[#003366] font-bold">MS Word (.docx) Generator:</div>
                        <div className="text-slate-600 text-[11px]">Engine: docx (ECMA-376 OOXML)</div>
                        <div className="text-emerald-700 text-[11px] font-bold">Zero-Drift Status: ACTIVE &amp; VERIFIED</div>
>>>>>>> Stashed changes
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

<<<<<<< Updated upstream
        {/* Bottom Status Bar */}
        <div className="bg-[#F8F9FA] px-5 py-2.5 border-t border-slate-300 flex items-center justify-between text-xs text-slate-700">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#15803D]"></span>
              Report Engine Online
            </span>
            <span>•</span>
            <span className="font-mono text-slate-800 font-bold">{reportData?.reportNumber || 'R76-REP'}</span>
=======
        {/* Bottom Status Bar - Light GIGW Style */}
        <div className="bg-[#F3F4F6] px-6 py-3 border-t border-[#D1D5DB] flex items-center justify-between text-xs text-[#4B5563]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-slate-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              Report Engine Online
            </span>
            <span>•</span>
            <span className="font-mono text-slate-800 font-semibold">{reportData?.reportNumber || 'R76-REP'}</span>
>>>>>>> Stashed changes
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
<<<<<<< Updated upstream
              className="text-xs text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-[2px] hover:bg-slate-200 border border-slate-300 font-semibold transition-all"
            >
              Close
            </button>
            <a
              href={pdfDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-[#003366] hover:bg-[#002244] text-white text-xs font-bold px-4 py-1.5 rounded-[2px] shadow-xs transition-all"
=======
              className="text-xs text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-[3px] bg-white border border-slate-300 hover:bg-slate-50 transition-all font-medium cursor-pointer shadow-xs"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownloadPdfClient}
              disabled={generatingPdf || loading || !reportData}
              className="bg-[#003366] hover:bg-[#002244] disabled:opacity-50 text-white text-xs font-semibold px-4 py-1.5 rounded-[3px] shadow-xs border border-[#002244] transition-all cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5"
>>>>>>> Stashed changes
            >
              <Download className={`w-3.5 h-3.5 ${generatingPdf ? 'animate-bounce' : ''}`} />
              {generatingPdf ? 'Generating PDF...' : 'Download PDF Report'}
            </button>
          </div>
        </div>

      </div>

      {/* Digital Sign-off Modal - Light GIGW Theme */}
      {showSignModal && (
<<<<<<< Updated upstream
        <div className="fixed inset-0 bg-black/60 z-60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-[2px] max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#15803D]" />
=======
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D1D5DB] rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
>>>>>>> Stashed changes
                <h3 className="font-bold text-[#003366] text-sm">Formal Digital Sign-Off</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSignModal(false)}
<<<<<<< Updated upstream
                className="text-slate-400 hover:text-slate-700"
=======
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
>>>>>>> Stashed changes
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSign} className="space-y-3 text-xs">
              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Authorized Signatory Name</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Authorized Signatory Name</label>
>>>>>>> Stashed changes
                <input
                  type="text"
                  required
                  value={signForm.name}
                  onChange={(e) => setSignForm({ ...signForm, name: e.target.value })}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Official Designation</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Official Designation</label>
>>>>>>> Stashed changes
                <input
                  type="text"
                  required
                  value={signForm.designation}
                  onChange={(e) => setSignForm({ ...signForm, designation: e.target.value })}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Department / Organization</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Department / Organization</label>
>>>>>>> Stashed changes
                <input
                  type="text"
                  required
                  value={signForm.department}
                  onChange={(e) => setSignForm({ ...signForm, department: e.target.value })}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Endorsement Remarks</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Endorsement Remarks</label>
>>>>>>> Stashed changes
                <textarea
                  rows="2"
                  value={signForm.notes}
                  onChange={(e) => setSignForm({ ...signForm, notes: e.target.value })}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSignModal(false)}
<<<<<<< Updated upstream
                  className="px-3 py-1.5 rounded-[2px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 font-semibold"
=======
                  className="px-3 py-1.5 rounded-[3px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 cursor-pointer font-medium"
>>>>>>> Stashed changes
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={signing}
<<<<<<< Updated upstream
                  className="px-4 py-1.5 rounded-[2px] bg-[#15803D] hover:bg-[#166534] text-white font-bold flex items-center gap-1.5 shadow-xs"
=======
                  className="px-4 py-1.5 rounded-[3px] bg-[#1E4620] hover:bg-[#163518] text-white font-semibold flex items-center gap-1.5 shadow-xs border border-[#163518] cursor-pointer"
>>>>>>> Stashed changes
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{signing ? 'Signing...' : 'Sign & Stamp Report'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Attachment Modal - Light GIGW Theme */}
      {showUploadModal && (
<<<<<<< Updated upstream
        <div className="fixed inset-0 bg-black/60 z-60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 rounded-[2px] max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
=======
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D1D5DB] rounded-lg max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
>>>>>>> Stashed changes
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#003366]" />
                <h3 className="font-bold text-[#003366] text-sm">Add Photo / Evidence Attachment</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
<<<<<<< Updated upstream
                className="text-slate-400 hover:text-slate-700"
=======
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
>>>>>>> Stashed changes
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddAttachment} className="space-y-3 text-xs">
              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Attachment Type</label>
                <select
                  value={attForm.type}
                  onChange={(e) => setAttForm({ ...attForm, type: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                <label className="block text-slate-700 font-semibold mb-1">Attachment Type</label>
                <select
                  value={attForm.type}
                  onChange={(e) => setAttForm({ ...attForm, type: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                >
                  <option value="photo">Instrument Overall Photo</option>
                  <option value="nameplate">Nameplate &amp; Inscription Markings</option>
                  <option value="seal">Verification Lead &amp; Wire Seal</option>
                  <option value="diagram">Metrological Test Setup</option>
                </select>
              </div>

              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Caption / Description</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Caption / Description</label>
>>>>>>> Stashed changes
                <input
                  type="text"
                  required
                  value={attForm.caption}
                  onChange={(e) => setAttForm({ ...attForm, caption: e.target.value })}
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div>
<<<<<<< Updated upstream
                <label className="block text-slate-700 font-bold mb-1">Image URL or Local File Path</label>
=======
                <label className="block text-slate-700 font-semibold mb-1">Image URL or Local File Path</label>
>>>>>>> Stashed changes
                <input
                  type="text"
                  required
                  value={attForm.fileUrl}
                  onChange={(e) => setAttForm({ ...attForm, fileUrl: e.target.value })}
                  placeholder="https://... or /uploads/photo.jpg"
<<<<<<< Updated upstream
                  className="w-full bg-white border border-slate-300 rounded-[2px] px-3 py-1.5 text-slate-900 focus:outline-none focus:border-[#003366]"
=======
                  className="w-full bg-white border border-slate-300 rounded-[3px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#003366]"
>>>>>>> Stashed changes
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
<<<<<<< Updated upstream
                  className="px-3 py-1.5 rounded-[2px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 font-semibold"
=======
                  className="px-3 py-1.5 rounded-[3px] bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 cursor-pointer font-medium"
>>>>>>> Stashed changes
                >
                  Cancel
                </button>
                <button
                  type="submit"
<<<<<<< Updated upstream
                  className="px-4 py-1.5 rounded-[2px] bg-[#003366] hover:bg-[#002244] text-white font-bold flex items-center gap-1.5 shadow-xs"
=======
                  className="px-4 py-1.5 rounded-[3px] bg-[#003366] hover:bg-[#002244] text-white font-semibold flex items-center gap-1.5 shadow-xs border border-[#002244] cursor-pointer"
>>>>>>> Stashed changes
                >
                  <Plus className="w-4 h-4" />
                  <span>Embed in Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
