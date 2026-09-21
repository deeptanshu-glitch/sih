import React, { useState, useEffect } from 'react';
import Header, { ROLES_CONFIG } from './components/Header';
import EvaluationSetup from './components/EvaluationSetup';
import TestNavigationSidebar from './components/TestNavigationSidebar';
import OverallVerdictSummary from './components/OverallVerdictSummary';
import ReportViewerModal from './components/ReportViewerModal';
import AssignedTestsQueue from './components/roles/AssignedTestsQueue';
import ApplicantDashboard from './components/roles/ApplicantDashboard';
import ReviewerDashboard from './components/roles/ReviewerDashboard';
import AdminDashboard from './components/roles/AdminDashboard';

// 14 Test Input Forms
import AccuracyTestForm from './components/forms/AccuracyTestForm';
import RepeatabilityTestForm from './components/forms/RepeatabilityTestForm';
import EccentricityTestForm from './components/forms/EccentricityTestForm';
import DiscriminationTestForm from './components/forms/DiscriminationTestForm';
import WarmupTestForm from './components/forms/WarmupTestForm';
import ZeroSettingTestForm from './components/forms/ZeroSettingTestForm';
import TareTestForm from './components/forms/TareTestForm';
import CreepTestForm from './components/forms/CreepTestForm';
import ZeroReturnTestForm from './components/forms/ZeroReturnTestForm';
import TemperatureTestForm from './components/forms/TemperatureTestForm';
import TemperatureEffectZeroForm from './components/forms/TemperatureEffectZeroForm';
import TiltTestForm from './components/forms/TiltTestForm';
import PowerSupplyTestForm from './components/forms/PowerSupplyTestForm';
import SpanStabilityTestForm from './components/forms/SpanStabilityTestForm';

import { calculateAndPersistTest, fetchInstruments, fetchTestApplicability, createEvaluationSession } from './services/api';

export default function App() {
  // Global RBAC Role State ('applicant' | 'tester' | 'reviewer' | 'admin')
  const [currentRole, setCurrentRole] = useState('tester');

<<<<<<< Updated upstream
  // Evaluation & Session State
  const [evaluationSession, setEvaluationSession] = useState(null);
=======
import { 
  fetchApplications, 
  calculateAndPersistTest, 
  fetchTestApplicability,
  fetchEvaluationById,
  completeEvaluation
} from './services/api';

import { 
  Building2, 
  FlaskConical, 
  Stamp, 
  ShieldAlert, 
  ArrowLeft, 
  CheckCircle2, 
  Scale,
  Award,
  ChevronRight,
  HelpCircle,
  FileText
} from 'lucide-react';

function MainAppContent() {
  const { currentRole, currentUser, isAuthenticated, logout, loading: authLoading } = useAuth();
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'signup'

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [applications, setApplications] = useState([]);

  // Modals & Active State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [selectedCorrectionApp, setSelectedCorrectionApp] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDetailsApp, setSelectedDetailsApp] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [activeReportApp, setActiveReportApp] = useState(null);

  // Reviewer active screen
  const [selectedReviewApp, setSelectedReviewApp] = useState(null);

  // Evaluator active testing session
  const [activeEvaluationSession, setActiveEvaluationSession] = useState(null);
>>>>>>> Stashed changes
  const [activeTestId, setActiveTestId] = useState('accuracy');
  const [isSummaryActive, setIsSummaryActive] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedReportSession, setSelectedReportSession] = useState(null);

  // Accessibility State (GIGW standard)
  const [fontScale, setFontScale] = useState('md'); // 'sm' | 'md' | 'lg' | 'xl'
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [lang, setLang] = useState('en'); // 'en' | 'hi'

  // Applications & Roster State for RBAC
  const [applications, setApplications] = useState([
    {
      id: 'APP-2026-1042',
      modelName: 'Essae DS-215 Precision Counter Scale',
      accuracyClass: 'III',
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      scaleInterval: 5,
      powerSource: '230V AC Mains / Internal Rechargeable Battery',
      indicationType: 'Digital Electronic Display',
      manufacturer: 'Essae-Teraoka Pvt Ltd',
      submissionDate: '2026-09-12',
      assignedEngineer: 'R. Kumar',
      status: 'Under Testing',
      verdict: 'PASS',
      certificateNo: 'OIML-R76-DOCA-2026-001',
    },
    {
      id: 'APP-2026-1043',
      modelName: 'Avery Weigh-Tronix ZM400 Platform Scale',
      accuracyClass: 'III',
      maxCapacity: 60000,
      minCapacity: 400,
      verificationScaleInterval: 20,
      scaleInterval: 20,
      powerSource: '230V AC Mains',
      indicationType: 'Digital Graphic Terminal',
      manufacturer: 'Avery India Metrology Ltd',
      submissionDate: '2026-09-15',
      assignedEngineer: 'S. Verma',
      status: 'Under Testing',
      verdict: 'Pending',
      certificateNo: null,
    },
    {
      id: 'APP-2026-1044',
      modelName: 'Sartorius Cubis II Microbalance',
      accuracyClass: 'I',
      maxCapacity: 220,
      minCapacity: 1,
      verificationScaleInterval: 0.001,
      scaleInterval: 0.0001,
      powerSource: '100-240V AC Multi-adapter',
      indicationType: 'Digital TFT Color Touchscreen',
      manufacturer: 'Sartorius Lab Instruments',
      submissionDate: '2026-09-16',
      assignedEngineer: 'Unassigned',
      status: 'Submitted',
      verdict: 'Pending',
      certificateNo: null,
    },
    {
      id: 'APP-2026-1041',
      modelName: 'Mettler Toledo BBA231 Industrial Bench Scale',
      accuracyClass: 'III',
      maxCapacity: 30000,
      minCapacity: 200,
      verificationScaleInterval: 10,
      scaleInterval: 10,
      powerSource: '230V AC Mains',
      indicationType: 'Backlit LCD Display',
      manufacturer: 'Mettler-Toledo India Pvt Ltd',
      submissionDate: '2026-09-08',
      assignedEngineer: 'P. Mukherjee',
      status: 'Approved',
      verdict: 'PASS',
      certificateNo: 'OIML-R76-DOCA-2026-992',
    },
  ]);

  // System Audit Logs
  const [auditLogs, setAuditLogs] = useState([
    {
      timestamp: '19-Sep-2026 14:10:22',
      user: 'S. N. Pillai',
      role: 'Lab Admin',
      action: 'Assigned Task APP-2026-1042 to R. Kumar',
      target: 'Essae DS-215',
    },
    {
      timestamp: '19-Sep-2026 14:45:00',
      user: 'R. Kumar',
      role: 'Testing Engineer',
      action: 'Submitted Accuracy & Repeatability observations',
      target: 'Evaluation EVAL-2026-01',
    },
    {
      timestamp: '19-Sep-2026 15:20:18',
      user: 'Dr. V. K. Sharma',
      role: 'Reviewer / Officer',
      action: 'Reviewed & Digitally Certified Model',
      target: 'Mettler Toledo BBA231',
    },
  ]);

  useEffect(() => {
    document.body.className = `font-scale-${fontScale} ${isHighContrast ? 'high-contrast-mode' : ''}`;
  }, [fontScale, isHighContrast]);

  // Auto-initialize standard session if none on mount
  useEffect(() => {
    async function initDefault() {
      if (evaluationSession) return;
      const instruments = await fetchInstruments();
      if (instruments && instruments.length > 0) {
        const selected = instruments[0];
        const applicability = await fetchTestApplicability(
          selected.id || selected._id,
          'initial_verification',
          selected
        );
        setEvaluationSession({
          session: { id: 'session-demo-001' },
          instrument: selected,
          evaluationType: 'initial_verification',
          applicability,
          operator: 'R. Kumar (Senior Metrologist)',
        });
      }
    }
    initDefault();
  }, []);

  const handleSessionStarted = (sessionData) => {
    setEvaluationSession(sessionData);
    setIsSummaryActive(false);
    const firstApplicable = sessionData.applicability?.tests?.find((t) => t.applicable);
    setActiveTestId(firstApplicable ? firstApplicable.testType : 'accuracy');
  };

  const handleResetSession = () => {
    if (window.confirm('Reset current test bench and choose a different instrument?')) {
      setEvaluationSession(null);
      setTestResults({});
      setIsSummaryActive(false);
      setIsReportModalOpen(false);
    }
  };

  const handleSubmitTest = async (testType, observations) => {
    if (!evaluationSession) return;
    const evaluationId = evaluationSession.session?.id || evaluationSession.session?._id;
    const operator = evaluationSession.operator || 'R. Kumar';

    const result = await calculateAndPersistTest(
      evaluationId,
      testType,
      observations,
      operator
    );

    setTestResults((prev) => ({
      ...prev,
      [testType]: result,
    }));

    // Append to audit logs
    setAuditLogs((prev) => [
      {
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' ' + new Date().toLocaleDateString('en-GB'),
        user: ROLES_CONFIG[currentRole]?.name || 'Testing Engineer',
        role: ROLES_CONFIG[currentRole]?.roleTitle || 'Testing Engineer',
        action: `Recorded observations for test: ${testType}`,
        target: evaluationSession.instrument?.modelName || 'Instrument Under Test',
      },
      ...prev,
    ]);

    return result;
  };

  const handleProceedToReport = () => {
    setSelectedReportSession(evaluationSession);
    setIsReportModalOpen(true);
  };

<<<<<<< Updated upstream
  // RBAC Action: Assign Engineer (Admin role)
  const handleAssignEngineer = (appId, engineerName) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              assignedEngineer: engineerName,
              status: engineerName === 'Unassigned' ? 'Submitted' : 'Under Testing',
            }
          : app
      )
=======
  const handleOpenCorrectionModal = (app) => {
    setSelectedCorrectionApp(app);
    setIsCorrectionModalOpen(true);
  };

  const handleOpenDetailsModal = (app) => {
    setSelectedDetailsApp(app);
    setIsDetailsModalOpen(true);
  };

  const handleStartEvaluation = async (app) => {
    try {
      const fullApp = await fetchEvaluationById(app.id || app._id);
      setActiveEvaluationSession(fullApp || app);
      setActiveTab('testing');
      setActiveTestId('accuracy');
      setIsSummaryActive(false);
      // Populate existing test results
      if (fullApp && Array.isArray(fullApp.tests)) {
        const resultsMap = {};
        fullApp.tests.forEach((t) => {
          resultsMap[t.testType] = t;
        });
        setTestResults(resultsMap);
      }
    } catch (e) {
      setActiveEvaluationSession(app);
      setActiveTab('testing');
    }
  };

  const handleOpenReviewScreen = async (app) => {
    try {
      const fullApp = await fetchEvaluationById(app.id || app._id);
      setSelectedReviewApp(fullApp || app);
    } catch (e) {
      setSelectedReviewApp(app);
    }
  };

  const handleCalculateTest = async (testType, observations) => {
    if (!activeEvaluationSession) return;
    const evalId = activeEvaluationSession.id || activeEvaluationSession._id;
    try {
      const result = await calculateAndPersistTest(evalId, testType, observations, currentUser?.name || 'Inspector');
      setTestResults((prev) => ({
        ...prev,
        [testType]: result,
      }));
      return result;
    } catch (err) {
      alert(err.message || 'Test calculation failed');
      throw err;
    }
  };

  const handleCompleteEvaluation = async (remarks) => {
    if (!activeEvaluationSession) return;
    const evalId = activeEvaluationSession.id || activeEvaluationSession._id;
    try {
      await completeEvaluation(evalId, remarks);
      alert('Evaluation completed successfully and forwarded to Approving Authority.');
      setActiveEvaluationSession(null);
      setActiveTab('dashboard');
      loadApplications();
    } catch (err) {
      alert(err.message || 'Cannot complete evaluation');
    }
  };

  // If auth state is validating token
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F9F9F9] flex flex-col justify-center items-center font-sans">
        <div className="flex flex-col items-center gap-3 p-8 bg-white rounded-lg border border-slate-300 shadow-md">
          <div className="w-10 h-10 border-4 border-[#003366] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-[#003366] uppercase tracking-wider">
            Validating Official Metrology Session...
          </p>
          <p className="text-[11px] text-slate-500">Connecting to secure Government Database</p>
        </div>
      </div>
    );
  }

  // If not authenticated, render Login / Signup screens
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F9F9F9] flex flex-col justify-between font-sans">
        <div>
          <GovUtilityBar onNavigateHome={() => setAuthScreen('login')} />
          <GovMainHeader />
          <TricolorBar />
        </div>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex items-center justify-center">
          {authScreen === 'signup' ? (
            <SignupPage onSwitchToLogin={() => setAuthScreen('login')} />
          ) : (
            <LoginPage onSwitchToSignup={() => setAuthScreen('signup')} />
          )}
        </main>

        <footer className="bg-[#002244] text-white border-t border-blue-900 py-6 text-xs select-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-2">
            <p className="font-semibold text-blue-200">
              National Metrology Model Approval Portal • Directorate of Legal Metrology, Government of India
            </p>
            <p className="text-[11px] text-slate-400">
              Compliant with Guidelines for Indian Government Websites (GIGW 3.0) &amp; OIML International Recommendations
            </p>
          </div>
        </footer>
      </div>
>>>>>>> Stashed changes
    );

    setAuditLogs((prev) => [
      {
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' ' + new Date().toLocaleDateString('en-GB'),
        user: 'S. N. Pillai',
        role: 'Lab Admin',
        action: `Assigned task ${appId} to ${engineerName}`,
        target: appId,
      },
      ...prev,
    ]);
  };

  // RBAC Action: New Application (Applicant role)
  const handleNewApplication = (newApp) => {
    setApplications((prev) => [newApp, ...prev]);
    setAuditLogs((prev) => [
      {
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' ' + new Date().toLocaleDateString('en-GB'),
        user: 'Rajesh Mehta',
        role: 'Applicant / Manufacturer',
        action: `Submitted new application ${newApp.id}`,
        target: newApp.modelName,
      },
      ...prev,
    ]);
  };

  // RBAC Action: Reviewer Approves & Certifies (Reviewer role)
  const handleApproveAndCertify = (evalId) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === evalId || app.modelName === evaluationSession?.instrument?.modelName
          ? {
              ...app,
              status: 'Approved',
              certificateNo: `OIML-R76-DOCA-${Date.now().toString(36).toUpperCase()}`,
            }
          : app
      )
    );

    setAuditLogs((prev) => [
      {
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' ' + new Date().toLocaleDateString('en-GB'),
        user: 'Dr. V. K. Sharma',
        role: 'Reviewer / Officer',
        action: `Approved & Digitally Certified Model`,
        target: evaluationSession?.instrument?.modelName || evalId,
      },
      ...prev,
    ]);

    alert('Type Approval Certificate successfully issued and digitally stamped under Legal Metrology Rules, 2011!');
  };

  // RBAC Action: Reviewer Rejects / Sends for Retest (Reviewer role)
  const handleRejectRetest = (evalId, remarks) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === evalId || app.modelName === evaluationSession?.instrument?.modelName
          ? {
              ...app,
              status: 'Rejected',
            }
          : app
      )
    );

    setAuditLogs((prev) => [
      {
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false }) + ' ' + new Date().toLocaleDateString('en-GB'),
        user: 'Dr. V. K. Sharma',
        role: 'Reviewer / Officer',
        action: `Rejected / Sent for Retest. Remark: ${remarks}`,
        target: evalId,
      },
      ...prev,
    ]);

    alert(`Retest order issued for ${evalId}. Instructions dispatched to laboratory testing queue.`);
  };

  // Testing Engineer: Switch active workbench instrument from Assigned Queue
  const handleSelectInstrumentForTesting = async (item) => {
    const inst = {
      id: item.id || item._id,
      modelName: item.modelName,
      accuracyClass: item.accuracyClass,
      maxCapacity: item.maxCapacity,
      minCapacity: item.minCapacity,
      verificationScaleInterval: item.verificationScaleInterval,
      scaleInterval: item.scaleInterval,
      powerSource: item.powerSource,
      indicationType: item.indicationType,
      manufacturerId: { name: item.manufacturer || 'Manufacturer' },
    };

    const applicability = await fetchTestApplicability(inst.id, 'initial_verification', inst);
    setEvaluationSession({
      session: { id: `session-${item.id}` },
      instrument: inst,
      evaluationType: 'initial_verification',
      applicability,
      operator: 'R. Kumar (Testing Engineer)',
    });
    setTestResults({});
    setIsSummaryActive(false);
  };

  const renderActiveTestForm = () => {
    if (!evaluationSession) return null;

    const commonProps = {
      instrument: evaluationSession.instrument,
      evaluationId: evaluationSession.session?.id || evaluationSession.session?._id,
      operator: evaluationSession.operator,
      onSubmitTest: handleSubmitTest,
      persistedResult: testResults[activeTestId],
      lang,
    };

    switch (activeTestId) {
      case 'accuracy':
        return <AccuracyTestForm {...commonProps} />;
      case 'repeatability':
        return <RepeatabilityTestForm {...commonProps} />;
      case 'eccentricity':
        return <EccentricityTestForm {...commonProps} />;
      case 'discrimination':
        return <DiscriminationTestForm {...commonProps} />;
      case 'warm_up':
        return <WarmupTestForm {...commonProps} />;
      case 'zero_setting':
        return <ZeroSettingTestForm {...commonProps} />;
      case 'tare':
        return <TareTestForm {...commonProps} />;
      case 'creep':
        return <CreepTestForm {...commonProps} />;
      case 'zero_return':
        return <ZeroReturnTestForm {...commonProps} />;
      case 'temperature':
        return <TemperatureTestForm {...commonProps} />;
      case 'temperature_effect_zero':
        return <TemperatureEffectZeroForm {...commonProps} />;
      case 'tilt':
        return <TiltTestForm {...commonProps} />;
      case 'power_supply':
        return <PowerSupplyTestForm {...commonProps} />;
      case 'span_stability':
        return <SpanStabilityTestForm {...commonProps} />;
      default:
        return <AccuracyTestForm {...commonProps} />;
    }
  };

  const currentDateStr = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex flex-col font-sans">
      {/* 1. Skip to Main Content (GIGW Mandatory Accessibility Feature) */}
      <a href="#main-content" className="skip-link">
        Skip to main content / मुख्य सामग्री पर जाएं
      </a>

      {/* 2. Top Utility Bar */}
      <div className="bg-[#002147] text-white text-xs border-b border-[#001730]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-200">
              भारत सरकार | Government of India
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              Department of Consumer Affairs (DoCA)
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-300">
              {currentDateStr}
            </span>

            {/* Font Size Toggles */}
            <div className="flex items-center gap-1 border-l border-r border-slate-700 px-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">
                Text:
              </span>
              <button
                type="button"
                onClick={() => setFontScale('sm')}
                className={`px-1.5 py-0.5 rounded-[2px] font-bold text-xs transition-colors ${
                  fontScale === 'sm' ? 'bg-[#FF9933] text-slate-950' : 'hover:bg-slate-800 text-slate-200'
                }`}
                title="Decrease Font Size (A-)"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontScale('md')}
                className={`px-1.5 py-0.5 rounded-[2px] font-bold text-xs transition-colors ${
                  fontScale === 'md' ? 'bg-[#FF9933] text-slate-950' : 'hover:bg-slate-800 text-slate-200'
                }`}
                title="Standard Font Size (A)"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale('lg')}
                className={`px-1.5 py-0.5 rounded-[2px] font-bold text-xs transition-colors ${
                  fontScale === 'lg' ? 'bg-[#FF9933] text-slate-950' : 'hover:bg-slate-800 text-slate-200'
                }`}
                title="Increase Font Size (A+)"
              >
                A+
              </button>
            </div>

            {/* High Contrast Toggle */}
            <button
              type="button"
              onClick={() => setIsHighContrast(!isHighContrast)}
              className={`px-2 py-0.5 rounded-[2px] text-[11px] font-bold border transition-colors ${
                isHighContrast
                  ? 'bg-yellow-400 text-black border-yellow-300'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
              }`}
              title="Toggle High Contrast Mode"
            >
              {isHighContrast ? 'Standard Mode' : 'High Contrast'}
            </button>

            {/* Language Switcher */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1.5 py-0.5 text-[11px] font-bold ${
                  lang === 'en' ? 'text-[#FF9933] underline underline-offset-2' : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <span className="text-slate-500">/</span>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-1.5 py-0.5 text-[11px] font-bold ${
                  lang === 'hi' ? 'text-[#FF9933] underline underline-offset-2' : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Government Header with User Profile & Role Switcher */}
      <Header
        evaluationSession={evaluationSession}
        onResetSession={handleResetSession}
        onOpenReport={() => {
          setSelectedReportSession(evaluationSession);
          setIsReportModalOpen(true);
        }}
        currentRole={currentRole}
        onRoleChange={(newRole) => {
          setCurrentRole(newRole);
        }}
      />

      {/* 4. RBAC Dynamic Dashboard Views */}
      <div id="main-content" tabIndex="-1" className="flex-1 flex flex-col focus:outline-none">
        {/* VIEW 1: APPLICANT / MANUFACTURER */}
        {currentRole === 'applicant' && (
          <ApplicantDashboard
            applications={applications}
            onNewApplication={handleNewApplication}
            onViewCertificate={(app) => {
              setSelectedReportSession({
                instrument: {
                  modelName: app.modelName,
                  accuracyClass: app.accuracyClass,
                  maxCapacity: app.maxCapacity,
                  minCapacity: app.minCapacity,
                  verificationScaleInterval: app.verificationScaleInterval,
                  scaleInterval: app.scaleInterval,
                  powerSource: app.powerSource,
                  indicationType: app.indicationType,
                  manufacturerId: { name: app.manufacturer },
                },
                session: { id: app.id },
                evaluationType: 'pattern_approval',
                operator: 'Legal Metrology Officer',
              });
              setIsReportModalOpen(true);
            }}
          />
        )}

        {/* VIEW 2: TESTING ENGINEER (Full Verification Bench + My Assigned Tests) */}
        {currentRole === 'tester' && (
          <div className="flex-1 flex flex-col md:flex-row">
            {/* Left Dynamic Test Navigation Sidebar */}
            <TestNavigationSidebar
              activeTestId={activeTestId}
              onSelectTest={(id) => {
                setActiveTestId(id);
                setIsSummaryActive(false);
              }}
              applicability={evaluationSession?.applicability}
              testResults={testResults}
              onOpenSummary={() => setIsSummaryActive(true)}
              isSummaryActive={isSummaryActive}
            />

            {/* Center/Right Dynamic Form Body */}
            <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-140px)]">
              {/* Top Section: "My Assigned Tests" (Queue of assigned instruments) */}
              <AssignedTestsQueue
                assignedInstruments={applications.filter(
                  (a) => a.assignedEngineer === 'R. Kumar' || a.status === 'Under Testing'
                )}
                activeInstrumentId={evaluationSession?.instrument?.id || evaluationSession?.instrument?._id}
                onSelectInstrumentForTesting={handleSelectInstrumentForTesting}
              />
<<<<<<< Updated upstream

              {/* Main Test Form or Compliance Summary */}
              {!evaluationSession ? (
                <EvaluationSetup onSessionStarted={handleSessionStarted} lang={lang} />
              ) : isSummaryActive ? (
                <OverallVerdictSummary
                  evaluationSession={evaluationSession}
                  testResults={testResults}
                  applicability={evaluationSession.applicability}
                  onProceedToReport={handleProceedToReport}
                  onSelectTest={(id) => {
                    setActiveTestId(id);
                    setIsSummaryActive(false);
                  }}
                  lang={lang}
                />
              ) : (
                renderActiveTestForm()
              )}
            </main>
=======
            ) : (
              <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
                {activeTestId === 'accuracy' && (
                  <AccuracyTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['accuracy']}
                    savedResult={testResults['accuracy']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('accuracy', obs)}
                  />
                )}
                {activeTestId === 'repeatability' && (
                  <RepeatabilityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['repeatability']}
                    savedResult={testResults['repeatability']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('repeatability', obs)}
                  />
                )}
                {activeTestId === 'eccentricity' && (
                  <EccentricityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['eccentricity']}
                    savedResult={testResults['eccentricity']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('eccentricity', obs)}
                  />
                )}
                {activeTestId === 'discrimination' && (
                  <DiscriminationTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['discrimination']}
                    savedResult={testResults['discrimination']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('discrimination', obs)}
                  />
                )}
                {activeTestId === 'warm_up' && (
                  <WarmupTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['warm_up']}
                    savedResult={testResults['warm_up']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('warm_up', obs)}
                  />
                )}
                {activeTestId === 'zero_setting' && (
                  <ZeroSettingTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['zero_setting']}
                    savedResult={testResults['zero_setting']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('zero_setting', obs)}
                  />
                )}
                {activeTestId === 'tare' && (
                  <TareTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['tare']}
                    savedResult={testResults['tare']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('tare', obs)}
                  />
                )}
                {activeTestId === 'creep' && (
                  <CreepTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['creep']}
                    savedResult={testResults['creep']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('creep', obs)}
                  />
                )}
                {activeTestId === 'zero_return' && (
                  <ZeroReturnTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['zero_return']}
                    savedResult={testResults['zero_return']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('zero_return', obs)}
                  />
                )}
                {activeTestId === 'temperature' && (
                  <TemperatureTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['temperature']}
                    savedResult={testResults['temperature']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('temperature', obs)}
                  />
                )}
                {activeTestId === 'temperature_effect_zero' && (
                  <TemperatureEffectZeroForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['temperature_effect_zero']}
                    savedResult={testResults['temperature_effect_zero']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('temperature_effect_zero', obs)}
                  />
                )}
                {activeTestId === 'tilt' && (
                  <TiltTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['tilt']}
                    savedResult={testResults['tilt']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('tilt', obs)}
                  />
                )}
                {activeTestId === 'power_supply' && (
                  <PowerSupplyTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['power_supply']}
                    savedResult={testResults['power_supply']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('power_supply', obs)}
                  />
                )}
                {activeTestId === 'span_stability' && (
                  <SpanStabilityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name}
                    persistedResult={testResults['span_stability']}
                    savedResult={testResults['span_stability']}
                    onSubmitTest={(type, obs) => handleCalculateTest(type, obs)}
                    onCalculate={(obs) => handleCalculateTest('span_stability', obs)}
                  />
                )}
              </div>
            )}
>>>>>>> Stashed changes
          </div>
        )}

        {/* VIEW 3: REVIEWER / LEGAL METROLOGY OFFICER */}
        {currentRole === 'reviewer' && (
          <ReviewerDashboard
            completedEvaluations={applications.map((app) => ({
              id: app.id,
              instrument: {
                modelName: app.modelName,
                accuracyClass: app.accuracyClass,
                maxCapacity: app.maxCapacity,
                minCapacity: app.minCapacity,
                verificationScaleInterval: app.verificationScaleInterval,
                scaleInterval: app.scaleInterval,
                powerSource: app.powerSource,
                indicationType: app.indicationType,
                manufacturerId: { name: app.manufacturer },
              },
              operator: app.assignedEngineer || 'R. Kumar',
              status: app.status,
              verdict: app.verdict || 'PASS',
              executedCount: 14,
            }))}
            onApproveAndCertify={handleApproveAndCertify}
            onRejectRetest={handleRejectRetest}
            onOpenReportViewer={(item) => {
              setSelectedReportSession({
                instrument: item.instrument,
                session: { id: item.id },
                evaluationType: 'pattern_approval',
                operator: item.operator,
              });
              setIsReportModalOpen(true);
            }}
          />
        )}

<<<<<<< Updated upstream
        {/* VIEW 4: LAB ADMINISTRATOR / ADMIN */}
=======
  return (
    <div className="min-h-screen bg-[#F0F4F8] flex flex-col font-sans text-slate-800">
      {/* 1. Government Utility Bar (Super Header) */}
      <GovUtilityBar onNavigateHome={() => setActiveTab('dashboard')} />

      {/* 2. Main Branding Header (Pure White Background) */}
      <GovMainHeader />

      {/* 3. Indian Tricolor Divider */}
      <TricolorBar />

      {/* 4. Horizontal Primary Navigation Bar (#003366 NIC Blue) */}
      <HorizontalNavbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSelectTest={(testId) => {
          setActiveTestId(testId);
          setIsSummaryActive(false);
        }}
        isMobileNavOpen={isMobileNavOpen}
        setIsMobileNavOpen={setIsMobileNavOpen}
      />

      {/* 5. Breadcrumb bar */}
      <div className="bg-slate-100/90 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-1.5 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 font-medium">
          <span className="text-[#004B87] font-bold">Home</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="capitalize text-slate-700">{currentRole.replace('_', ' ')}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[#004B87] font-bold uppercase tracking-wide">{activeTab.replace('_', ' ')}</span>
        </div>
      </div>

      {/* 6. Main Content Area */}
      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5">
        {/* ADMIN ROLE VIEWS */}
>>>>>>> Stashed changes
        {currentRole === 'admin' && (
          <AdminDashboard
            applications={applications}
            onAssignEngineer={handleAssignEngineer}
            auditLogs={auditLogs}
          />
        )}
      </div>

      {/* 5. GIGW Formal Indian Government Footer */}
      <footer className="bg-[#002147] text-white text-xs border-t-2 border-[#FF9933] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div>
              <p className="font-semibold text-slate-200">
                Department of Consumer Affairs, Ministry of Consumer Affairs, Food and Public Distribution, Government of India
              </p>
              <p className="text-slate-400 text-[11px] mt-0.5">
                NAWI OIML R-76 Test Report Automation Portal • Legal Metrology Division • Role: {ROLES_CONFIG[currentRole]?.roleTitle}
              </p>
            </div>
            <div className="text-center md:text-right text-[11px] text-slate-400">
              <p>Designed and Developed for SIH • Compliant with GIGW 3.0</p>
              <p className="text-slate-500 mt-0.5">Page Last Updated: {currentDateStr}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* OIML R-76 Certificate & Report Viewer Hub */}
      {isReportModalOpen && (
        <ReportViewerModal
          evaluationSession={selectedReportSession || evaluationSession}
          testResults={testResults}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}
    </div>
  );
}
