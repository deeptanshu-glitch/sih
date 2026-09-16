import React, { useState } from 'react';
import Header from './components/Header';
import EvaluationSetup from './components/EvaluationSetup';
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

import { calculateAndPersistTest } from './services/api';
import { FileCheck, Sparkles, Check } from 'lucide-react';

export default function App() {
  const [evaluationSession, setEvaluationSession] = useState(null);
  const [activeTestId, setActiveTestId] = useState('accuracy');
  const [isSummaryActive, setIsSummaryActive] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [reportHandOffModal, setReportHandOffModal] = useState(false);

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
    setReportHandOffModal(true);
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

      {/* Member 4 Report Hand-off Notification Modal */}
      {reportHandOffModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Evaluation Session Ready for Report</h3>
                <span className="text-xs text-slate-400">Hand-off Interface: Member 3 → Member 4</span>
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800 font-mono">
              <div>Session ID: <span className="text-cyan-300">{evaluationSession.session?.id || evaluationSession.session?._id}</span></div>
              <div>Model: <span className="text-white">{evaluationSession.instrument?.modelName}</span></div>
              <div>Manufacturer: <span className="text-white">{evaluationSession.instrument?.manufacturerId?.name}</span></div>
              <div>Completed Tests: <span className="text-emerald-400 font-bold">{Object.keys(testResults).length}</span></div>
              <div>Tests Embedded in Record: <span className="text-emerald-400 font-bold">evaluations.tests[] Array</span></div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Member 3 has completed capturing and persisting all test observations, errors, MPE calculations, and verdicts into the MongoDB evaluation document. The session is now ready for Member 4 to generate the formal OIML R-76 Certificate PDF & Editable Word document!
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setReportHandOffModal(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
              >
                Close & Return to Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
