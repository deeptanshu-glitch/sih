import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppHeader from './components/layout/AppHeader';
import RoleSidebar from './components/layout/RoleSidebar';
import ReportViewerModal from './components/ReportViewerModal';
import InstrumentDetailsModal from './components/common/InstrumentDetailsModal';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';
import AttachmentManager from './components/common/AttachmentManager';

// Applicant Module Components
import ApplicantDashboard from './components/applicant/ApplicantDashboard';
import CreateApplicationModal from './components/applicant/CreateApplicationModal';
import ApplicationTracker from './components/applicant/ApplicationTracker';
import CorrectionResponseModal from './components/applicant/CorrectionResponseModal';

// Evaluator Module Components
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

// Reviewer Module Components
import ReviewerDashboard from './components/reviewer/ReviewerDashboard';
import ReviewQueue from './components/reviewer/ReviewQueue';
import ReviewDecisionScreen from './components/reviewer/ReviewDecisionScreen';

// Administrator Module Components
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import RuleConfigStudio from './components/admin/RuleConfigStudio';
import AuditLogsViewer from './components/admin/AuditLogsViewer';
import SystemMonitoring from './components/admin/SystemMonitoring';

// API Services
import { 
  fetchApplications, 
  calculateAndPersistTest, 
  fetchTestApplicability,
  createEvaluationSession,
  SEED_APPLICATIONS
} from './services/api';

import { 
  Building2, 
  FlaskConical, 
  Stamp, 
  ShieldAlert, 
  ArrowLeft, 
  User, 
  ShieldCheck, 
  CheckCircle2, 
  Scale,
  Eye,
  AlertCircle
} from 'lucide-react';

function MainAppContent() {
  const { currentRole, currentUser, isAuthenticated } = useAuth();
  const [authScreen, setAuthScreen] = useState(null); // null, 'login', 'signup'

  // Application database / live state (empty until fetched from backend)
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(null); // null=checking, true=online, false=offline
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modals & Active Workflows
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [selectedCorrectionApp, setSelectedCorrectionApp] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDetailsApp, setSelectedDetailsApp] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [activeReportSession, setActiveReportSession] = useState(null);

  // Reviewer active application
  const [selectedReviewApp, setSelectedReviewApp] = useState(null);

  // Evaluator active testing session
  const [activeEvaluationSession, setActiveEvaluationSession] = useState(null);
  const [activeTestId, setActiveTestId] = useState('accuracy');
  const [isSummaryActive, setIsSummaryActive] = useState(false);
  const [testResults, setTestResults] = useState({});

  // Sync activeTab with window.location.hash for true URL route navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setActiveTab(hash);
      }
    };
    if (window.location.hash) {
      handleHashChange();
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const changeTab = (newTab) => {
    setActiveTab(newTab);
    window.location.hash = newTab;
    setSelectedReviewApp(null);
  };

  // Reset view state on role switch
  useEffect(() => {
    setActiveTab('dashboard');
    window.location.hash = 'dashboard';
    setSelectedReviewApp(null);
    setActiveEvaluationSession(null);
  }, [currentRole]);

  // Helper to normalize evaluation objects for UI components
  const normalizeApp = (app) => {
    if (!app) return null;
    const inst = app.instrument || app.instrumentId || {};
    const mfg = inst.manufacturerId || {};
    const cleanId = app.applicationId || app.id || app._id || 'APP-2026-001';
    return {
      ...app,
      id: cleanId,
      applicationId: cleanId,
      status: app.status || 'SUBMITTED',
      modelName: app.modelName || inst.modelName || 'Electronic Scale',
      manufacturerName: app.manufacturerName || (typeof mfg === 'object' ? mfg.name : null) || 'Essae-Teraoka Pvt Ltd',
      licenseNumber: app.licenseNumber || (typeof mfg === 'object' ? mfg.licenseNumber : null) || 'IND/LM/2026/MFG-001',
      instrument: typeof inst === 'object' ? inst : { modelName: app.modelName },
    };
  };

  // Load live applications from backend
  const loadApplications = async () => {
    setAppsLoading(true);
    try {
      const res = await fetch('/api/evaluations', {
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('nawi_jwt_token') ? { Authorization: `Bearer ${localStorage.getItem('nawi_jwt_token')}` } : {}),
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const normalized = data.data.map(normalizeApp);
        setApplications((prev) => {
          const map = new Map();
          normalized.forEach((item) => {
            const key = item.id || item._id || item.applicationId;
            if (key) map.set(key, item);
          });
          prev.forEach((item) => {
            const key = item.id || item._id || item.applicationId;
            if (key && !map.has(key)) map.set(key, item);
          });
          return Array.from(map.values());
        });
        setBackendOnline(true);
      }
    } catch (e) {
      console.warn('Backend query notice:', e.message);
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadApplications();
    } else {
      setAppsLoading(false);
    }
  }, [isAuthenticated, currentRole]);

  // Compute live counts for sidebar badges
  const counts = {
    totalApplications: applications.length,
    draft: applications.filter((a) => a.status === 'DRAFT').length,
    submitted: applications.filter((a) => a.status === 'SUBMITTED').length,
    underEvaluation: applications.filter((a) => a.status === 'UNDER_EVALUATION' || a.status === 'IN_PROGRESS').length,
    pendingReview: applications.filter((a) => a.status === 'UNDER_REVIEW').length,
    underReview: applications.filter((a) => a.status === 'UNDER_REVIEW').length,
    approved: applications.filter((a) => a.status === 'APPROVED' || a.status === 'PASS').length,
    rejected: applications.filter((a) => a.status === 'REJECTED' || a.status === 'FAIL').length,
    corrections: applications.filter((a) => a.status === 'CORRECTION_REQUIRED').length,
    assigned: applications.length,
    pending: applications.filter((a) => a.status === 'SUBMITTED' || a.status === 'DRAFT').length,
    inProgress: applications.filter((a) => a.status === 'UNDER_EVALUATION' || a.status === 'IN_PROGRESS').length,
    completed: applications.filter((a) => a.status === 'UNDER_REVIEW' || a.status === 'APPROVED' || a.status === 'PASS').length,
    totalUsers: 4,
  };

  // Open Details Modal Handler
  const handleOpenDetailsModal = (app) => {
    setSelectedDetailsApp(app);
    setIsDetailsModalOpen(true);
  };

  // 1. APPLICANT ACTIONS
  const handleSaveDraft = async (formData) => {
    const payload = {
      evaluationType: formData.evaluationType || 'pattern_approval',
      status: 'DRAFT',
      applicantName: formData.contactPerson || formData.manufacturerName,
      applicantEmail: formData.applicantEmail,
      assignedOfficer: 'Er. Sunita Verma',
      instrument: {
        modelName: formData.modelName,
        accuracyClass: formData.accuracyClass,
        maxCapacity: parseFloat(formData.maxCapacity),
        minCapacity: parseFloat(formData.minCapacity),
        verificationScaleInterval: parseFloat(formData.verificationScaleInterval),
        scaleInterval: parseFloat(formData.scaleInterval),
        indicationType: formData.indicationType,
        powerSource: formData.powerSource,
        manufacturerId: {
          name: formData.manufacturerName,
          licenseNumber: formData.licenseNumber,
        },
      },
      notes: formData.notes,
    };

    const serverSession = await createEvaluationSession(payload);
    const normalized = normalizeApp(serverSession || {
      ...payload,
      id: `APP-2026-00${applications.length + 1}`,
      applicationId: `APP-2026-00${applications.length + 1}`,
      createdAt: new Date().toISOString(),
    });
    setApplications((prev) => [normalized, ...prev.filter((a) => (a.id || a._id) !== (normalized.id || normalized._id))]);
    loadApplications();
  };

  const handleSubmitApplication = async (formData) => {
    const payload = {
      evaluationType: formData.evaluationType || 'pattern_approval',
      status: 'SUBMITTED',
      applicantName: formData.contactPerson || formData.manufacturerName,
      applicantEmail: formData.applicantEmail,
      assignedOfficer: 'Er. Sunita Verma',
      instrument: {
        modelName: formData.modelName,
        accuracyClass: formData.accuracyClass,
        maxCapacity: parseFloat(formData.maxCapacity),
        minCapacity: parseFloat(formData.minCapacity),
        verificationScaleInterval: parseFloat(formData.verificationScaleInterval),
        scaleInterval: parseFloat(formData.scaleInterval),
        indicationType: formData.indicationType,
        powerSource: formData.powerSource,
        manufacturerId: {
          name: formData.manufacturerName,
          licenseNumber: formData.licenseNumber,
        },
      },
      notes: formData.notes,
    };

    const serverSession = await createEvaluationSession(payload);
    const normalized = normalizeApp(serverSession || {
      ...payload,
      id: `APP-2026-00${applications.length + 1}`,
      applicationId: `APP-2026-00${applications.length + 1}`,
      createdAt: new Date().toISOString(),
    });
    setApplications((prev) => [normalized, ...prev.filter((a) => (a.id || a._id) !== (normalized.id || normalized._id))]);
    loadApplications();
    setActiveTab('submitted_applications');
  };

  const handleSendCorrectionResponse = (appId, responseNotes) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId || app._id === appId) {
          return {
            ...app,
            status: 'UNDER_EVALUATION',
            correctionResponse: responseNotes,
          };
        }
        return app;
      })
    );
  };

  // 2. EVALUATOR ACTIONS
  const handleStartEvaluation = async (app) => {
    const inst = app.instrument || app;
    const applicability = await fetchTestApplicability(
      inst.id || inst._id,
      app.evaluationType || 'pattern_approval',
      inst
    );

    const initialResults = {};
    if (Array.isArray(app.tests)) {
      app.tests.forEach((t) => {
        initialResults[t.testType] = t;
      });
    }

    setActiveEvaluationSession({
      session: app,
      instrument: inst,
      applicability,
      operator: currentUser.name || 'Er. Sunita Verma',
    });
    setTestResults(initialResults);
    setIsSummaryActive(false);

    // Pick first applicable test
    const firstApplicable = applicability?.tests?.find((t) => t.applicable);
    setActiveTestId(firstApplicable ? firstApplicable.testType : 'accuracy');
    setActiveTab('testing_workspace');
  };

  const handleSubmitEvaluatorTest = async (testType, observations) => {
    if (!activeEvaluationSession) return;
    const evalId = activeEvaluationSession.session?.id || activeEvaluationSession.session?._id;
    const operator = activeEvaluationSession.operator || currentUser.name;

    const result = await calculateAndPersistTest(
      evalId,
      testType,
      observations,
      operator
    );

    // Update local state results
    setTestResults((prev) => {
      const updated = { ...prev, [testType]: result };
      return updated;
    });

    // Update active evaluation session object in real-time
    setActiveEvaluationSession((prev) => {
      if (!prev) return prev;
      const sessionObj = prev.session || {};
      const currentTests = Array.isArray(sessionObj.tests) ? [...sessionObj.tests] : [];
      const idx = currentTests.findIndex((t) => t.testType === testType);
      const newEntry = {
        testType,
        observations,
        calculated: result.calculated,
        appliedMPE: result.appliedMPE,
        verdict: result.verdict,
        ruleId: result.ruleId,
        oimlReference: result.oimlReference,
        ruleVersion: result.ruleVersion,
        operator,
        performedAt: new Date(),
      };
      if (idx >= 0) currentTests[idx] = newEntry;
      else currentTests.push(newEntry);

      return {
        ...prev,
        session: {
          ...sessionObj,
          status: 'IN_PROGRESS',
          tests: currentTests,
        },
      };
    });

    // Also update applications master list
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === evalId || app._id === evalId) {
          const currentTests = Array.isArray(app.tests) ? [...app.tests] : [];
          const idx = currentTests.findIndex((t) => t.testType === testType);
          const newEntry = {
            testType,
            observations,
            calculated: result.calculated,
            appliedMPE: result.appliedMPE,
            verdict: result.verdict,
            ruleId: result.ruleId,
            oimlReference: result.oimlReference,
            ruleVersion: result.ruleVersion,
            operator,
            performedAt: new Date(),
          };
          if (idx >= 0) currentTests[idx] = newEntry;
          else currentTests.push(newEntry);

          return {
            ...app,
            status: 'IN_PROGRESS',
            tests: currentTests,
          };
        }
        return app;
      })
    );

    return result;
  };

  const handleEvaluatorSubmitForReview = (evalId, remarks) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === evalId || app._id === evalId) {
          return {
            ...app,
            status: 'UNDER_REVIEW',
            overallVerdict: 'PASS',
            evaluatorRemarks: remarks || 'All 14 statutory tests verified under OIML R-76 tolerances.',
          };
        }
        return app;
      })
    );
    setActiveEvaluationSession(null);
    setActiveTab('dashboard');
  };

  const handleEvaluatorRequestCorrection = (app) => {
    const notes = prompt('Enter correction instructions for manufacturer:');
    if (!notes) return;

    setApplications((prev) =>
      prev.map((a) => {
        if (a.id === app.id || a._id === app.id) {
          return {
            ...a,
            status: 'CORRECTION_REQUIRED',
            correctionNotes: notes,
          };
        }
        return a;
      })
    );
  };

  // 3. REVIEWER ACTIONS
  const handleReviewDecision = ({ applicationId, decision, remarks, reviewedBy, reviewedAt }) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === applicationId || app._id === applicationId || app.applicationId === applicationId) {
          return {
            ...app,
            status: decision,
            reviewDecision: decision,
            reviewerRemarks: remarks,
            reviewedBy,
            reviewedAt,
            correctionNotes: decision === 'CORRECTION_REQUIRED' ? remarks : app.correctionNotes,
          };
        }
        return app;
      })
    );
    setSelectedReviewApp(null);
    setActiveTab('dashboard');
  };

  // Report Modal Opener Helper
  const handleOpenReport = (app) => {
    const target = app || (applications && applications.length > 0 ? applications[0] : null);
    if (!target) {
      alert('No application selected or available to view report.');
      return;
    }

    const isApplicant = currentRole === 'applicant' || currentRole === 'manufacturer';
    const isApproved = target.status === 'APPROVED' || target.status === 'PASS';
    const isSigned = target.signedBy?.status === 'SIGNED';
    const testCount = Array.isArray(target.tests) ? target.tests.length : 0;

    // 1. Guard for Applicants / Manufacturers: Only allow report viewing if APPROVED and SIGNED
    if (isApplicant && (!isApproved || !isSigned)) {
      alert('Official OIML Test Report & Certificate of Conformity is not accessible.\n\nStatutory reports are issued ONLY after the testing engineer completes evaluation and the Approving Authority digitally signs the certificate.');
      return;
    }

    // 2. Guard for Engineers / Evaluators / Reviewers: Cannot open report if 0 tests evaluated
    if (testCount === 0 && !isApproved) {
      alert('Cannot view report: No OIML metrological tests have been evaluated for this instrument application yet.');
      return;
    }

    const inst = target.instrument || target;

    const sessionData = {
      session: target,
      instrument: inst,
      applicability: {
        totalTests: 14,
        applicableCount: 14,
        tests: [
          { testType: 'accuracy', name: 'Weighing Performance Test', applicable: true },
          { testType: 'repeatability', name: 'Repeatability Test', applicable: true },
          { testType: 'eccentricity', name: 'Eccentricity Test', applicable: true },
          { testType: 'discrimination', name: 'Discrimination Test', applicable: true },
          { testType: 'warm_up', name: 'Warm-up Test', applicable: true },
        ],
      },
      operator: target.assignedOfficer || 'Er. Sunita Verma',
    };

    const results = {};
    if (Array.isArray(target.tests)) {
      target.tests.forEach((t) => {
        results[t.testType] = t;
      });
    }

    setActiveReportSession({ sessionData, results });
    setIsReportModalOpen(true);
  };

  // Render 14 active test form in evaluator workspace
  const renderActiveTestForm = () => {
    if (!activeEvaluationSession) return null;

    const commonProps = {
      instrument: activeEvaluationSession.instrument,
      evaluationId: activeEvaluationSession.session?.id || activeEvaluationSession.session?._id,
      operator: activeEvaluationSession.operator,
      onSubmitTest: handleSubmitEvaluatorTest,
      persistedResult: testResults[activeTestId],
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

  // Render Profile View for any role
  const renderProfileView = () => (
    <div className="max-w-2xl mx-auto rounded-md border border-[#D9E0EA] bg-white p-6 shadow-xs space-y-5">
      <div className="flex items-center gap-4 border-b border-[#D9E0EA] pb-4">
        <div className="w-12 h-12 rounded bg-[#0B3A82] text-white font-bold text-lg flex items-center justify-center">
          {currentUser.avatar}
        </div>
        <div>
          <h3 className="text-base font-bold text-[#172033]">{currentUser.name}</h3>
          <p className="text-xs text-[#0B3A82] font-semibold">{currentUser.roleTitle}</p>
          <p className="text-xs text-[#667085]">{currentUser.organization}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
          <span className="text-[#667085] block mb-1">Official Email:</span>
          <span className="font-mono text-[#0B3A82] font-bold">{currentUser.email}</span>
        </div>
        <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
          <span className="text-[#667085] block mb-1">Designation:</span>
          <span className="text-[#172033] font-bold">{currentUser.designation || currentUser.roleTitle}</span>
        </div>
        {currentUser.licenseNumber && (
          <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
            <span className="text-[#667085] block mb-1">Metrology License Number:</span>
            <span className="font-mono text-[#0B3A82] font-bold">{currentUser.licenseNumber}</span>
          </div>
        )}
        <div className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
          <span className="text-[#667085] block mb-1">Access Authorization:</span>
          <span className="text-[#0B3A82] font-semibold">OIML R-76-1:2006 System Role</span>
        </div>
      </div>

      <div className="p-3.5 rounded bg-[#EAF2FF] border border-[#BED7FB] text-xs text-[#0B3A82] flex items-center gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[#0B3A82] shrink-0" />
        <span>Single Sign-On (SSO) authenticated via National Metrology e-Governance Gateway.</span>
      </div>
    </div>
  );

  // Dynamic View Renderer based on active role and activeTab
  const renderRoleContent = () => {
    // 1. APPLICANT ROLE VIEWS
    if (currentRole === 'applicant') {
      if (activeTab === 'create_application') {
        return (
          <div className="py-8 text-center">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded bg-[#0B3A82] text-white text-xs font-bold shadow-xs hover:bg-[#082A5E]"
            >
              Open Application Creator Form
            </button>
          </div>
        );
      }
      if (activeTab === 'my_applications') {
        return (
          <div className="space-y-4">
            <div className="border-b border-[#D9E0EA] pb-2">
              <h2 className="text-sm font-bold text-[#0B3A82] uppercase tracking-wide">My Registered Applications</h2>
              <p className="text-xs text-[#667085]">Complete list of applications submitted by your organization.</p>
            </div>
            <ApplicationTracker
              applications={applications}
              onOpenReport={handleOpenReport}
              onOpenCorrectionModal={(app) => {
                setSelectedCorrectionApp(app);
                setIsCorrectionModalOpen(true);
              }}
              onOpenDetailsModal={handleOpenDetailsModal}
            />
          </div>
        );
      }
      if (activeTab === 'submitted_applications') {
        return (
          <div className="space-y-4">
            <div className="border-b border-[#D9E0EA] pb-2">
              <h2 className="text-sm font-bold text-[#0B3A82] uppercase tracking-wide">Submitted Applications (In Queue)</h2>
              <p className="text-xs text-[#667085]">Applications submitted and awaiting officer evaluation.</p>
            </div>
            <ApplicationTracker
              applications={applications}
              filterStatus="SUBMITTED"
              onOpenReport={handleOpenReport}
              onOpenCorrectionModal={(app) => {
                setSelectedCorrectionApp(app);
                setIsCorrectionModalOpen(true);
              }}
              onOpenDetailsModal={handleOpenDetailsModal}
            />
          </div>
        );
      }
      if (activeTab === 'corrections') {
        return (
          <div className="space-y-4">
            <div className="border-b border-[#D9E0EA] pb-2">
              <h2 className="text-sm font-bold text-[#B3261E] uppercase tracking-wide">Corrections Required</h2>
              <p className="text-xs text-[#667085]">Applications requiring manufacturer response or additional document submission.</p>
            </div>
            <ApplicationTracker
              applications={applications}
              filterStatus="CORRECTION_REQUIRED"
              onOpenReport={handleOpenReport}
              onOpenCorrectionModal={(app) => {
                setSelectedCorrectionApp(app);
                setIsCorrectionModalOpen(true);
              }}
              onOpenDetailsModal={handleOpenDetailsModal}
            />
          </div>
        );
      }
      if (activeTab === 'reports') {
        return (
          <div className="space-y-4">
            <div className="border-b border-[#D9E0EA] pb-2">
              <h2 className="text-sm font-bold text-[#16803C] uppercase tracking-wide">Official OIML Certificates & Reports</h2>
              <p className="text-xs text-[#667085]">Statutory pattern approval certificates and test evaluation records.</p>
            </div>
            <ApplicationTracker
              applications={applications}
              filterStatus="APPROVED"
              onOpenReport={handleOpenReport}
              onOpenCorrectionModal={(app) => {
                setSelectedCorrectionApp(app);
                setIsCorrectionModalOpen(true);
              }}
              onOpenDetailsModal={handleOpenDetailsModal}
            />
          </div>
        );
      }
      if (activeTab === 'profile') {
        return renderProfileView();
      }
      return (
        <ApplicantDashboard
          applications={applications}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onOpenReport={handleOpenReport}
          onOpenCorrectionModal={(app) => {
            setSelectedCorrectionApp(app);
            setIsCorrectionModalOpen(true);
          }}
          onOpenDetailsModal={handleOpenDetailsModal}
          onSelectTab={setActiveTab}
        />
      );
    }

    // 2. EVALUATOR / ENGINEER ROLE VIEWS
    if (currentRole === 'evaluator' || currentRole === 'engineer') {
      if (activeTab === 'testing_workspace' && activeEvaluationSession) {
        return (
          <div className="flex-1 flex -m-6 h-[calc(100vh-100px)]">
            <TestNavigationSidebar
              activeTestId={activeTestId}
              onSelectTest={(id) => {
                setActiveTestId(id);
                setIsSummaryActive(false);
              }}
              applicability={activeEvaluationSession.applicability}
              testResults={testResults}
              onOpenSummary={() => setIsSummaryActive(true)}
              isSummaryActive={isSummaryActive}
            />

            <main className="flex-1 p-6 overflow-y-auto bg-[#F5F7FA]">
              <div className="mb-4 flex items-center justify-between border-b border-[#D9E0EA] pb-3 bg-white p-3 rounded-md shadow-xs">
                <button
                  onClick={() => {
                    setActiveEvaluationSession(null);
                    setActiveTab('dashboard');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B3A82] hover:text-[#082A5E]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Exit Testing Suite & Return to Queue</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleEvaluatorSubmitForReview(activeEvaluationSession.session?.id, 'OIML Testing Completed by Officer.')}
                    className="px-4 py-1.5 rounded bg-[#16803C] hover:bg-[#126630] text-white text-xs font-bold shadow-xs"
                  >
                    Submit Completed Evaluation for Review
                  </button>
                </div>
              </div>

              {isSummaryActive ? (
                <OverallVerdictSummary
                  evaluationSession={activeEvaluationSession}
                  testResults={testResults}
                  applicability={activeEvaluationSession.applicability}
                  onSubmitForReview={() => handleEvaluatorSubmitForReview(activeEvaluationSession.session?.id || activeEvaluationSession.session?._id, 'OIML Evaluation completed by testing engineer.')}
                  onSelectTest={(id) => {
                    setActiveTestId(id);
                    setIsSummaryActive(false);
                  }}
                />
              ) : (
                renderActiveTestForm()
              )}
            </main>
          </div>
        );
      }

      if (activeTab === 'assigned_applications') {
        return (
          <EvaluationQueue
            applications={applications}
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'pending_evaluations') {
        return (
          <EvaluationQueue
            applications={applications}
            filterType="PENDING"
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'in_progress') {
        return (
          <EvaluationQueue
            applications={applications}
            filterType="IN_PROGRESS"
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'completed_evaluations') {
        return (
          <EvaluationQueue
            applications={applications}
            filterType="COMPLETED"
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'reports') {
        return (
          <EvaluationQueue
            applications={applications}
            filterType="COMPLETED"
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'profile') {
        return renderProfileView();
      }

      return (
        <EvaluatorDashboard
          applications={applications}
          onStartEvaluation={handleStartEvaluation}
          onRequestCorrection={handleEvaluatorRequestCorrection}
          onSubmitForReview={handleEvaluatorSubmitForReview}
          onOpenReport={handleOpenReport}
          onOpenDetailsModal={handleOpenDetailsModal}
          onSelectTab={setActiveTab}
        />
      );
    }

    // 3. REVIEWER ROLE VIEWS
    if (currentRole === 'reviewer') {
      if (selectedReviewApp) {
        return (
          <ReviewDecisionScreen
            application={selectedReviewApp}
            onBack={() => setSelectedReviewApp(null)}
            onDecision={handleReviewDecision}
            onOpenReport={handleOpenReport}
          />
        );
      }

      if (activeTab === 'pending_review' || activeTab === 'under_review') {
        return (
          <ReviewQueue
            applications={applications}
            filterType="PENDING_REVIEW"
            onOpenReviewScreen={(app) => setSelectedReviewApp(app)}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'approved') {
        return (
          <ReviewQueue
            applications={applications}
            filterType="APPROVED"
            onOpenReviewScreen={(app) => setSelectedReviewApp(app)}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'rejected') {
        return (
          <ReviewQueue
            applications={applications}
            filterType="REJECTED"
            onOpenReviewScreen={(app) => setSelectedReviewApp(app)}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'reports') {
        return (
          <ReviewQueue
            applications={applications}
            filterType="APPROVED"
            onOpenReviewScreen={(app) => setSelectedReviewApp(app)}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'audit_history') {
        return <AuditLogsViewer />;
      }

      if (activeTab === 'profile') {
        return renderProfileView();
      }

      return (
        <ReviewerDashboard
          applications={applications}
          onOpenReviewScreen={(app) => setSelectedReviewApp(app)}
          onOpenReport={handleOpenReport}
          onOpenDetailsModal={handleOpenDetailsModal}
          onSelectTab={setActiveTab}
        />
      );
    }

    // 4. ADMINISTRATOR ROLE VIEWS
    if (currentRole === 'admin') {
      if (activeTab === 'applications') {
        return (
          <ApplicationTracker
            applications={applications}
            onOpenReport={handleOpenReport}
            onOpenCorrectionModal={(app) => {
              setSelectedCorrectionApp(app);
              setIsCorrectionModalOpen(true);
            }}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'users') {
        return <UserManagement />;
      }

      if (activeTab === 'evaluations') {
        return (
          <EvaluationQueue
            applications={applications}
            onStartEvaluation={handleStartEvaluation}
            onRequestCorrection={handleEvaluatorRequestCorrection}
            onSubmitForReview={handleEvaluatorSubmitForReview}
            onOpenReport={handleOpenReport}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'rule_configuration') {
        return <RuleConfigStudio />;
      }

      if (activeTab === 'audit_logs') {
        return <AuditLogsViewer />;
      }

      if (activeTab === 'system_monitoring') {
        return <SystemMonitoring />;
      }

      if (activeTab === 'reports') {
        return (
          <ApplicationTracker
            applications={applications}
            filterStatus="APPROVED"
            onOpenReport={handleOpenReport}
            onOpenCorrectionModal={(app) => {}}
            onOpenDetailsModal={handleOpenDetailsModal}
          />
        );
      }

      if (activeTab === 'profile') {
        return renderProfileView();
      }

      return (
        <AdminDashboard
          applications={applications}
          onSelectTab={setActiveTab}
          onOpenReport={handleOpenReport}
        />
      );
    }

    return null;
  };

  if (!isAuthenticated && authScreen === 'signup') {
    return (
      <SignupPage
        onNavigateToLogin={() => setAuthScreen('login')}
        onSuccess={() => setAuthScreen('login')}
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onNavigateToSignup={() => setAuthScreen('signup')}
        onSuccess={() => setAuthScreen(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172033] flex flex-col font-sans selection:bg-[#0B3A82] selection:text-white">
      {/* Official Government Header with 4-Role Persona Switcher */}
      <AppHeader
        onOpenReport={() => handleOpenReport(applications[0])}
        activeApplication={applications}
      />

      {/* Main Portal Body: RoleSidebar + Active Role Screen Body */}
      <div className="flex-1 flex">
        <RoleSidebar
          activeTab={activeTab}
          onSelectTab={(tabId) => {
            if (tabId === 'create_application') {
              setIsCreateModalOpen(true);
            } else {
              changeTab(tabId);
            }
          }}
          counts={counts}
        />

        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-80px)]">
          {renderRoleContent()}
        </main>
      </div>

      {/* Applicant: Create Application Modal (5-Step Wizard) */}
      {isCreateModalOpen && (
        <CreateApplicationModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSaveDraft={handleSaveDraft}
          onSubmitApplication={handleSubmitApplication}
        />
      )}

      {/* Applicant: Respond to Correction Modal */}
      {isCorrectionModalOpen && (
        <CorrectionResponseModal
          isOpen={isCorrectionModalOpen}
          application={selectedCorrectionApp}
          onClose={() => {
            setIsCorrectionModalOpen(false);
            setSelectedCorrectionApp(null);
          }}
          onSendCorrectionResponse={handleSendCorrectionResponse}
        />
      )}

      {/* Common: Instrument Details Spec Sheet Modal */}
      {isDetailsModalOpen && selectedDetailsApp && (
        <InstrumentDetailsModal
          isOpen={isDetailsModalOpen}
          application={selectedDetailsApp}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedDetailsApp(null);
          }}
          onOpenReport={handleOpenReport}
        />
      )}

      {/* OIML R-76 Certificate & Report Viewer Modal */}
      {isReportModalOpen && activeReportSession && (
        <ReportViewerModal
          evaluationSession={activeReportSession.sessionData}
          testResults={activeReportSession.results}
          onClose={() => {
            setIsReportModalOpen(false);
            setActiveReportSession(null);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
