import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import GovUtilityBar from './components/layout/GovUtilityBar';
import GovMainHeader from './components/layout/GovMainHeader';
import TricolorBar from './components/layout/TricolorBar';
import HorizontalNavbar from './components/layout/HorizontalNavbar';

import ReportViewerModal from './components/ReportViewerModal';
import InstrumentDetailsModal from './components/common/InstrumentDetailsModal';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';
import InstrumentRegistry from './components/common/InstrumentRegistry';
import AiMetrologyAssistant from './components/common/AiMetrologyAssistant';
import PublicVerificationPage from './components/public/PublicVerificationPage';

// Role Views
import ApplicantDashboard from './components/applicant/ApplicantDashboard';
import CreateApplicationModal from './components/applicant/CreateApplicationModal';
import ApplicationTracker from './components/applicant/ApplicationTracker';
import CorrectionResponseModal from './components/applicant/CorrectionResponseModal';

import EvaluatorDashboard from './components/evaluator/EvaluatorDashboard';
import EvaluationQueue from './components/evaluator/EvaluationQueue';
import TestNavigationSidebar from './components/TestNavigationSidebar';
import OverallVerdictSummary from './components/OverallVerdictSummary';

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

import ReviewerDashboard from './components/reviewer/ReviewerDashboard';
import ReviewQueue from './components/reviewer/ReviewQueue';
import ReviewDecisionScreen from './components/reviewer/ReviewDecisionScreen';

import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import RuleConfigStudio from './components/admin/RuleConfigStudio';
import AuditLogsViewer from './components/admin/AuditLogsViewer';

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
  const { currentRole, currentUser, isAuthenticated, loading: authLoading, logout } = useAuth();
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'signup'
  const [isPublicVerifyMode, setIsPublicVerifyMode] = useState(() => {
    return (
      window.location.pathname.startsWith('/verify') ||
      window.location.search.includes('verify=')
    );
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);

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
  const [activeTestId, setActiveTestId] = useState('accuracy');
  const [isSummaryActive, setIsSummaryActive] = useState(false);
  const [testResults, setTestResults] = useState({});

  useEffect(() => {
    const handleLocationCheck = () => {
      if (window.location.pathname.startsWith('/verify') || window.location.search.includes('verify=')) {
        setIsPublicVerifyMode(true);
      }
    };
    window.addEventListener('popstate', handleLocationCheck);
    return () => window.removeEventListener('popstate', handleLocationCheck);
  }, []);

  // Reset view state on verified role change
  useEffect(() => {
    setActiveTab('dashboard');
    setSelectedReviewApp(null);
    setActiveEvaluationSession(null);
  }, [currentRole]);

  // Route protection map: ensure user stays inside their authorized role features
  const allowedTabsByRole = {
    admin: ['dashboard', 'users', 'instruments', 'applications', 'evaluations', 'rules', 'audit', 'reports'],
    manufacturer: ['dashboard', 'my_instruments', 'applications', 'track', 'corrections', 'certificates'],
    inspector: ['dashboard', 'assigned', 'testing', 'compliance', 'completed'],
    approving_authority: ['dashboard', 'pending_review', 'approved', 'rejected', 'certificates'],
  };

  useEffect(() => {
    if (isAuthenticated && currentRole) {
      const allowed = allowedTabsByRole[currentRole] || ['dashboard'];
      if (!allowed.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [activeTab, currentRole, isAuthenticated]);

  // Load backend applications
  const loadApplications = async () => {
    setAppsLoading(true);
    try {
      const data = await fetchApplications();
      setApplications(data || []);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadApplications();
    }
  }, [isAuthenticated, currentRole]);

  const handleOpenReport = (app) => {
    setActiveReportApp(app || activeEvaluationSession);
    setIsReportModalOpen(true);
  };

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
    const session = activeEvaluationSession || activeReportApp;
    if (!session) return;
    const evalId = session.id || session._id;
    try {
      await completeEvaluation(evalId, { remarks, reportData: { testResults, verdict: 'PASS' } });
      alert('Evaluation completed successfully and forwarded to Approving Authority.');
      setIsReportModalOpen(false);
      setActiveReportApp(null);
      setActiveEvaluationSession(null);
      setActiveTab('dashboard');
      loadApplications();
    } catch (err) {
      alert(err.message || 'Cannot complete evaluation');
    }
  };

  // 0. Standalone Public Verification Portal Route (Isolated from Auth Dashboard)
  if (isPublicVerifyMode) {
    return (
      <PublicVerificationPage
        onBackToPortal={() => {
          setIsPublicVerifyMode(false);
          window.history.pushState({}, '', '/');
        }}
      />
    );
  }

  // If auth state is initializing, show GIGW session loader
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F0F4F8] flex flex-col justify-center items-center font-sans">
        <div className="bg-white p-8 rounded-lg border border-slate-200 shadow-lg text-center max-w-sm w-full mx-4">
          <div className="w-12 h-12 rounded-full bg-[#003366] text-white flex items-center justify-center mx-auto mb-3 animate-spin">
            <Scale className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Authenticating Session...</h3>
          <p className="text-xs text-slate-500 mt-1">Connecting to Directorate of Legal Metrology secure gateway</p>
        </div>
      </div>
    );
  }

  // If not authenticated, render Login / Signup screens
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F0F4F8] flex flex-col justify-between font-sans">
        <div>
          <GovUtilityBar onNavigateVerify={() => setIsPublicVerifyMode(true)} />
          <GovMainHeader isMobileNavOpen={false} setIsMobileNavOpen={() => {}} onOpenReport={() => {}} />
          <TricolorBar />
        </div>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex items-center justify-center">
          {authScreen === 'signup' ? (
            <SignupPage
              onSwitchToLogin={() => setAuthScreen('login')}
              onSuccess={() => setAuthScreen('login')}
            />
          ) : (
            <LoginPage
              onSwitchToSignup={() => setAuthScreen('signup')}
              onNavigateToVerify={() => setIsPublicVerifyMode(true)}
              onSuccess={() => {}}
            />
          )}
        </main>

        <footer className="bg-[#002244] text-white border-t border-blue-900 py-6 text-xs select-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-2">
            <p className="font-semibold text-blue-200">
              National Metrology Model Approval Portal • Directorate of Legal Metrology, Government of India
            </p>
            <p className="text-[11px] text-slate-400">
              Compliant with Guidelines for Indian Government Websites (GIGW 3.0) & OIML International Recommendations
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Active testing bench view for inspector
  const renderTestingBench = () => {
    if (!activeEvaluationSession) {
      return (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-xs">
          <FlaskConical className="w-12 h-12 text-[#003366] mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">No Evaluation Session Selected</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Please navigate to "Assigned Evaluations" tab and click "Launch OIML Test Bench" on an assigned instrument.
          </p>
          <button
            onClick={() => setActiveTab('assigned')}
            className="mt-4 px-4 py-2 bg-[#003366] text-white rounded-md text-xs font-bold hover:bg-[#002244] cursor-pointer"
          >
            Go to Assigned Queue
          </button>
        </div>
      );
    }

    const inst = activeEvaluationSession.instrumentId || activeEvaluationSession.instrument || {};

    return (
      <div className="space-y-4">
        {/* Session Top Banner */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#003366]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#003366] uppercase tracking-wider font-mono">
                {activeEvaluationSession.applicationNumber || 'EVALUATION BENCH'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase">
                Testing in Progress
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              {inst.modelName || 'Electronic Non-Automatic Weighing Instrument'}
            </h3>
            <p className="text-xs text-slate-500">
              Accuracy Class {inst.accuracyClass || 'III'} • Max {inst.maxCapacity || 15000}{inst.unit || 'g'} • Verification Interval e = {inst.verificationScaleInterval || 5}{inst.unit || 'g'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSummaryActive(true)}
              className="px-3 py-2 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify Compliance & Complete</span>
            </button>
            <button
              onClick={() => setActiveEvaluationSession(null)}
              className="px-3 py-2 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Exit Bench
            </button>
          </div>
        </div>

        {/* Test Navigation + Active Form Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1">
            <TestNavigationSidebar
              activeTestId={activeTestId}
              onSelectTest={(id) => {
                setActiveTestId(id);
                setIsSummaryActive(false);
              }}
              onSelectSummary={() => setIsSummaryActive(true)}
              isSummaryActive={isSummaryActive}
              testResults={testResults}
              instrument={inst}
              evaluationType={activeEvaluationSession?.evaluationType || 'pattern_approval'}
            />
          </div>

          <div className="lg:col-span-3">
            {isSummaryActive ? (
              <OverallVerdictSummary
                evaluationSession={activeEvaluationSession}
                evaluation={activeEvaluationSession}
                testResults={testResults}
                onProceedToReport={() => handleOpenReport(activeEvaluationSession)}
                onOpenReport={() => handleOpenReport(activeEvaluationSession)}
                onSelectTest={(id) => {
                  setActiveTestId(id);
                  setIsSummaryActive(false);
                }}
                onCompleteEvaluation={handleCompleteEvaluation}
              />
            ) : (
              <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
                {activeTestId === 'accuracy' && (
                  <AccuracyTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['accuracy']}
                    savedResult={testResults['accuracy']}
                    onSubmitTest={(type, obs) => handleCalculateTest('accuracy', obs)}
                    onCalculate={(obs) => handleCalculateTest('accuracy', obs)}
                  />
                )}
                {activeTestId === 'repeatability' && (
                  <RepeatabilityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['repeatability']}
                    savedResult={testResults['repeatability']}
                    onSubmitTest={(type, obs) => handleCalculateTest('repeatability', obs)}
                    onCalculate={(obs) => handleCalculateTest('repeatability', obs)}
                  />
                )}
                {activeTestId === 'eccentricity' && (
                  <EccentricityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['eccentricity']}
                    savedResult={testResults['eccentricity']}
                    onSubmitTest={(type, obs) => handleCalculateTest('eccentricity', obs)}
                    onCalculate={(obs) => handleCalculateTest('eccentricity', obs)}
                  />
                )}
                {activeTestId === 'discrimination' && (
                  <DiscriminationTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['discrimination']}
                    savedResult={testResults['discrimination']}
                    onSubmitTest={(type, obs) => handleCalculateTest('discrimination', obs)}
                    onCalculate={(obs) => handleCalculateTest('discrimination', obs)}
                  />
                )}
                {activeTestId === 'warm_up' && (
                  <WarmupTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['warm_up']}
                    savedResult={testResults['warm_up']}
                    onSubmitTest={(type, obs) => handleCalculateTest('warm_up', obs)}
                    onCalculate={(obs) => handleCalculateTest('warm_up', obs)}
                  />
                )}
                {activeTestId === 'zero_setting' && (
                  <ZeroSettingTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['zero_setting']}
                    savedResult={testResults['zero_setting']}
                    onSubmitTest={(type, obs) => handleCalculateTest('zero_setting', obs)}
                    onCalculate={(obs) => handleCalculateTest('zero_setting', obs)}
                  />
                )}
                {activeTestId === 'tare' && (
                  <TareTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['tare']}
                    savedResult={testResults['tare']}
                    onSubmitTest={(type, obs) => handleCalculateTest('tare', obs)}
                    onCalculate={(obs) => handleCalculateTest('tare', obs)}
                  />
                )}
                {activeTestId === 'creep' && (
                  <CreepTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['creep']}
                    savedResult={testResults['creep']}
                    onSubmitTest={(type, obs) => handleCalculateTest('creep', obs)}
                    onCalculate={(obs) => handleCalculateTest('creep', obs)}
                  />
                )}
                {activeTestId === 'zero_return' && (
                  <ZeroReturnTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['zero_return']}
                    savedResult={testResults['zero_return']}
                    onSubmitTest={(type, obs) => handleCalculateTest('zero_return', obs)}
                    onCalculate={(obs) => handleCalculateTest('zero_return', obs)}
                  />
                )}
                {activeTestId === 'temperature' && (
                  <TemperatureTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['temperature']}
                    savedResult={testResults['temperature']}
                    onSubmitTest={(type, obs) => handleCalculateTest('temperature', obs)}
                    onCalculate={(obs) => handleCalculateTest('temperature', obs)}
                  />
                )}
                {activeTestId === 'temperature_effect_zero' && (
                  <TemperatureEffectZeroForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['temperature_effect_zero']}
                    savedResult={testResults['temperature_effect_zero']}
                    onSubmitTest={(type, obs) => handleCalculateTest('temperature_effect_zero', obs)}
                    onCalculate={(obs) => handleCalculateTest('temperature_effect_zero', obs)}
                  />
                )}
                {activeTestId === 'tilt' && (
                  <TiltTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['tilt']}
                    savedResult={testResults['tilt']}
                    onSubmitTest={(type, obs) => handleCalculateTest('tilt', obs)}
                    onCalculate={(obs) => handleCalculateTest('tilt', obs)}
                  />
                )}
                {activeTestId === 'power_supply' && (
                  <PowerSupplyTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['power_supply']}
                    savedResult={testResults['power_supply']}
                    onSubmitTest={(type, obs) => handleCalculateTest('power_supply', obs)}
                    onCalculate={(obs) => handleCalculateTest('power_supply', obs)}
                  />
                )}
                {activeTestId === 'span_stability' && (
                  <SpanStabilityTestForm
                    instrument={inst}
                    evaluationId={activeEvaluationSession?.id || activeEvaluationSession?._id}
                    operator={currentUser?.name || 'Testing Officer'}
                    persistedResult={testResults['span_stability']}
                    savedResult={testResults['span_stability']}
                    onSubmitTest={(type, obs) => handleCalculateTest('span_stability', obs)}
                    onCalculate={(obs) => handleCalculateTest('span_stability', obs)}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Authority active review screen
  if (selectedReviewApp) {
    return (
      <div className="min-h-screen bg-[#F9F9F9] flex flex-col font-sans">
        <GovUtilityBar onNavigateHome={() => setSelectedReviewApp(null)} />
        <GovMainHeader />
        <TricolorBar />
        <HorizontalNavbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobileNavOpen={isMobileNavOpen}
          setIsMobileNavOpen={setIsMobileNavOpen}
        />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5">
          <ReviewDecisionScreen
            application={selectedReviewApp}
            onBack={() => {
              setSelectedReviewApp(null);
              loadApplications();
            }}
            onOpenReport={() => handleOpenReport(selectedReviewApp)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col font-sans text-slate-800">
      {/* 1. Government Utility Bar (Super Header) */}
      <GovUtilityBar
        onNavigateHome={() => setActiveTab('dashboard')}
        onNavigateVerify={() => setIsPublicVerifyMode(true)}
      />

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
        {currentRole === 'admin' && (
          <>
            {activeTab === 'dashboard' && (
              <AdminDashboard
                onSelectTab={setActiveTab}
                onOpenReport={handleOpenReport}
              />
            )}
            {activeTab === 'users' && <UserManagement />}
            {activeTab === 'instruments' && <InstrumentRegistry isManufacturerOnly={false} />}
            {activeTab === 'applications' && (
              <AdminDashboard
                onSelectTab={setActiveTab}
                onOpenReport={handleOpenReport}
              />
            )}
            {activeTab === 'evaluations' && (
              <EvaluationQueue
                applications={applications}
                loading={appsLoading}
                onStartEvaluation={handleStartEvaluation}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
            {activeTab === 'rules' && <RuleConfigStudio />}
            {activeTab === 'audit' && <AuditLogsViewer />}
            {activeTab === 'reports' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#003366] mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-700" />
                  National Model Approval Certificate & Report Repository
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {applications.filter((a) => a.status === 'APPROVED' || a.reportNumber).map((app) => (
                    <div key={app.id || app._id} className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/50 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-800">{app.reportNumber || 'LM-IND-CERT'}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900 uppercase">APPROVED</span>
                      </div>
                      <p className="font-bold text-slate-900 mt-2 text-sm">{app.instrumentId?.modelName || 'Weighing Instrument'}</p>
                      <p className="text-xs text-slate-500">{app.applicantName || 'Registered Manufacturer'}</p>
                      <button
                        onClick={() => handleOpenReport(app)}
                        className="mt-3 w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Official Certificate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* MANUFACTURER ROLE VIEWS */}
        {currentRole === 'manufacturer' && (
          <>
            {activeTab === 'dashboard' && (
              <ApplicantDashboard
                onOpenCreateModal={() => setIsCreateModalOpen(true)}
                onOpenReport={handleOpenReport}
                onOpenCorrectionModal={handleOpenCorrectionModal}
                onOpenDetailsModal={handleOpenDetailsModal}
                onSelectTab={setActiveTab}
              />
            )}
            {activeTab === 'my_instruments' && <InstrumentRegistry isManufacturerOnly={true} />}
            {activeTab === 'applications' && (
              <ApplicantDashboard
                onOpenCreateModal={() => setIsCreateModalOpen(true)}
                onOpenReport={handleOpenReport}
                onOpenCorrectionModal={handleOpenCorrectionModal}
                onOpenDetailsModal={handleOpenDetailsModal}
                onSelectTab={setActiveTab}
              />
            )}
            {activeTab === 'track' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#003366] mb-4 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#003366]" />
                  Statutory Model Approval Lifecycle Tracker
                </h2>
                {applications.length > 0 ? (
                  <ApplicationTracker applications={applications} />
                ) : (
                  <p className="text-xs text-slate-400">No applications to track.</p>
                )}
              </div>
            )}
            {activeTab === 'corrections' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#003366] mb-4">Pending Correction Notices</h2>
                <div className="space-y-3">
                  {applications.filter((a) => a.status === 'CORRECTION_REQUIRED').map((app) => (
                    <div key={app.id || app._id} className="p-4 rounded-lg border border-amber-300 bg-amber-50 shadow-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-amber-900">{app.applicationNumber} - {app.instrumentId?.modelName}</p>
                        <p className="text-xs text-amber-800 mt-1">Remark: {app.correctionNotes || 'Additional technical documentation required'}</p>
                      </div>
                      <button
                        onClick={() => handleOpenCorrectionModal(app)}
                        className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded font-bold text-xs cursor-pointer"
                      >
                        Submit Response
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'certificates' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#003366] mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-700" />
                  My Approved NAWI Model Certificates
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {applications.filter((a) => a.status === 'APPROVED' || a.reportNumber).map((app) => (
                    <div key={app.id || app._id} className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/50 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-800">{app.reportNumber || 'LM-IND-CERT'}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900 uppercase">APPROVED</span>
                      </div>
                      <p className="font-bold text-slate-900 mt-2 text-sm">{app.instrumentId?.modelName || 'Weighing Instrument'}</p>
                      <button
                        onClick={() => handleOpenReport(app)}
                        className="mt-3 w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5" /> Download / View Certificate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* INSPECTOR ROLE VIEWS */}
        {currentRole === 'inspector' && (
          <>
            {activeTab === 'dashboard' && (
              <EvaluatorDashboard
                onStartEvaluation={handleStartEvaluation}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
                onSelectTab={setActiveTab}
              />
            )}
            {activeTab === 'assigned' && (
              <EvaluationQueue
                applications={applications}
                loading={appsLoading}
                onStartEvaluation={handleStartEvaluation}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
            {activeTab === 'testing' && renderTestingBench()}
            {activeTab === 'compliance' && renderTestingBench()}
            {activeTab === 'completed' && (
              <EvaluationQueue
                applications={applications.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'APPROVED')}
                loading={appsLoading}
                onStartEvaluation={handleStartEvaluation}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
          </>
        )}

        {/* APPROVING AUTHORITY ROLE VIEWS */}
        {currentRole === 'approving_authority' && (
          <>
            {activeTab === 'dashboard' && (
              <ReviewerDashboard
                onOpenReviewScreen={handleOpenReviewScreen}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
                onSelectTab={setActiveTab}
              />
            )}
            {activeTab === 'pending_review' && (
              <ReviewQueue
                applications={applications.filter((a) => a.status === 'PENDING_REVIEW' || a.status === 'UNDER_REVIEW')}
                loading={appsLoading}
                onOpenReviewScreen={handleOpenReviewScreen}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
            {activeTab === 'approved' && (
              <ReviewQueue
                applications={applications.filter((a) => a.status === 'APPROVED')}
                loading={appsLoading}
                onOpenReviewScreen={handleOpenReviewScreen}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
            {activeTab === 'rejected' && (
              <ReviewQueue
                applications={applications.filter((a) => a.status === 'REJECTED')}
                loading={appsLoading}
                onOpenReviewScreen={handleOpenReviewScreen}
                onOpenReport={handleOpenReport}
                onOpenDetailsModal={handleOpenDetailsModal}
              />
            )}
            {activeTab === 'certificates' && (
              <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#003366] mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-700" />
                  Official Signed Certificates Archive
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {applications.filter((a) => a.status === 'APPROVED' || a.reportNumber).map((app) => (
                    <div key={app.id || app._id} className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/50 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-emerald-800">{app.reportNumber || 'LM-IND-CERT'}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900 uppercase">APPROVED</span>
                      </div>
                      <p className="font-bold text-slate-900 mt-2 text-sm">{app.instrumentId?.modelName || 'Weighing Instrument'}</p>
                      <button
                        onClick={() => handleOpenReport(app)}
                        className="mt-3 w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Official Certificate
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Official Government Footer */}
      <footer className="bg-[#002244] text-white border-t border-blue-950 py-6 text-xs select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold text-white text-sm">
              Directorate of Legal Metrology • Department of Consumer Affairs
            </p>
            <p className="text-[11px] text-blue-200 mt-0.5">
              Government of India • Krishi Bhawan / Shastri Bhawan, New Delhi - 110001
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              Statutory Platform for Pattern Approval under Legal Metrology Act, 2009 and OIML R 76-1:2006
            </p>
          </div>
          <div className="text-right text-[11px] text-blue-200 space-y-1">
            <p>Designed strictly following <strong>GIGW 3.0 & NIC Guidelines</strong></p>
            <p className="text-slate-400">Portal Security Standard: ISO/IEC 27001 Certified Metrology Node</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateApplicationModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={(result) => {
            setIsCreateModalOpen(false);
            loadApplications();
            const appId = result?.applicationId || result?.evaluation?.applicationId || result?.evaluation?.applicationNumber;
            if (appId) {
              alert(`Application successfully submitted to Legal Metrology!\nOfficial Application ID: ${appId}`);
            }
          }}
        />
      )}

      {isCorrectionModalOpen && selectedCorrectionApp && (
        <CorrectionResponseModal
          isOpen={isCorrectionModalOpen}
          application={selectedCorrectionApp}
          onClose={() => {
            setIsCorrectionModalOpen(false);
            setSelectedCorrectionApp(null);
          }}
          onSuccess={() => {
            setIsCorrectionModalOpen(false);
            setSelectedCorrectionApp(null);
            loadApplications();
          }}
        />
      )}

      {isDetailsModalOpen && selectedDetailsApp && (
        <InstrumentDetailsModal
          isOpen={isDetailsModalOpen}
          application={selectedDetailsApp}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedDetailsApp(null);
          }}
        />
      )}

      {isReportModalOpen && (activeReportApp || activeEvaluationSession) && (
        <ReportViewerModal
          isOpen={isReportModalOpen}
          session={activeReportApp || activeEvaluationSession}
          evaluationSession={activeReportApp || activeEvaluationSession}
          testResults={testResults}
          onClose={() => {
            setIsReportModalOpen(false);
            setActiveReportApp(null);
          }}
          onCompleteEvaluation={handleCompleteEvaluation}
        />
      )}

      {/* Global AI Metrology Assistant Slide-out / Persistent Floating Widget */}
      <AiMetrologyAssistant />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}
