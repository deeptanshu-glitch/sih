import React, { useState } from 'react';
import Header from './components/Header';
import EvaluationSetup from './components/EvaluationSetup';
import TestNavigationSidebar from './components/TestNavigationSidebar';
import OverallVerdictSummary from './components/OverallVerdictSummary';
import ReportViewerModal from './components/ReportViewerModal';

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

import { calculateAndPersistTest } from './services/api';

export default function App() {
  const [evaluationSession, setEvaluationSession] = useState(null);
  const [activeTestId, setActiveTestId] = useState('accuracy');
  const [isSummaryActive, setIsSummaryActive] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const handleSessionStarted = (sessionData) => {
    setEvaluationSession(sessionData);
    setIsSummaryActive(false);

    // Pick first applicable test
    const firstApplicable = sessionData.applicability?.tests?.find((t) => t.applicable);
    setActiveTestId(firstApplicable ? firstApplicable.testType : 'accuracy');
  };

  const handleResetSession = () => {
    if (window.confirm('Reset current test session and choose a different instrument?')) {
      setEvaluationSession(null);
      setTestResults({});
      setIsSummaryActive(false);
      setIsReportModalOpen(false);
    }
  };

  const handleSubmitTest = async (testType, observations) => {
    if (!evaluationSession) return;
    const evaluationId = evaluationSession.session?.id || evaluationSession.session?._id;
    const operator = evaluationSession.operator || 'Technician';

    const result = await calculateAndPersistTest(
      evaluationId,
      testType,
      observations,
      operator
    );

    // Update local state results
    setTestResults((prev) => ({
      ...prev,
      [testType]: result,
    }));

    return result;
  };

  const handleProceedToReport = () => {
    setIsReportModalOpen(true);
  };

  const renderActiveTestForm = () => {
    if (!evaluationSession) return null;

    const commonProps = {
      instrument: evaluationSession.instrument,
      evaluationId: evaluationSession.session?.id || evaluationSession.session?._id,
      operator: evaluationSession.operator,
      onSubmitTest: handleSubmitTest,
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Top Bar */}
      <Header
        evaluationSession={evaluationSession}
        onResetSession={handleResetSession}
        onOpenReport={() => setIsReportModalOpen(true)}
      />

      {/* Main View Area */}
      {!evaluationSession ? (
        <main className="flex-1">
          <EvaluationSetup onSessionStarted={handleSessionStarted} />
        </main>
      ) : (
        <div className="flex-1 flex">
          {/* Left Dynamic Test Navigation Sidebar */}
          <TestNavigationSidebar
            activeTestId={activeTestId}
            onSelectTest={(id) => {
              setActiveTestId(id);
              setIsSummaryActive(false);
            }}
            applicability={evaluationSession.applicability}
            testResults={testResults}
            onOpenSummary={() => setIsSummaryActive(true)}
            isSummaryActive={isSummaryActive}
          />

          {/* Center/Right Dynamic Form Body */}
          <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-61px)]">
            {isSummaryActive ? (
              <OverallVerdictSummary
                evaluationSession={evaluationSession}
                testResults={testResults}
                applicability={evaluationSession.applicability}
                onProceedToReport={handleProceedToReport}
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
      )}

      {/* Member 4: Interactive OIML R-76 Certificate & Report Viewer Hub */}
      {isReportModalOpen && (
        <ReportViewerModal
          evaluationSession={evaluationSession}
          testResults={testResults}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}
    </div>
  );
}
