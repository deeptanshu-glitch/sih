import React, { useState, useEffect } from 'react';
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

  // Accessibility State (GIGW standard)
  const [fontScale, setFontScale] = useState('md'); // 'sm' | 'md' | 'lg' | 'xl'
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [lang, setLang] = useState('en'); // 'en' | 'hi'

  useEffect(() => {
    document.body.className = `font-scale-${fontScale} ${isHighContrast ? 'high-contrast-mode' : ''}`;
  }, [fontScale, isHighContrast]);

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

  // Live formatted current time in Indian Standard Time (IST)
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

      {/* 2. Top Utility Bar (Standard Government Accessibility Controls) */}
      <div className="bg-[#002147] text-white text-xs border-b border-[#001730]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Ministry & Portal Quick Text */}
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-200">
              भारत सरकार | Government of India
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">
              Department of Consumer Affairs (DoCA)
            </span>
          </div>

          {/* Right: Accessibility Controls */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Date Display */}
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

      {/* 3. Main Government Header with Lion Capital & DoCA details */}
      <Header
        evaluationSession={evaluationSession}
        onResetSession={handleResetSession}
        onOpenReport={() => setIsReportModalOpen(true)}
      />

      {/* 4. Main Body Area */}
      <div id="main-content" tabIndex="-1" className="flex-1 flex flex-col focus:outline-none">
        {!evaluationSession ? (
          <main className="flex-1 p-4 sm:p-6">
            <EvaluationSetup onSessionStarted={handleSessionStarted} lang={lang} />
          </main>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row">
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
            <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[calc(100vh-140px)]">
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
                  lang={lang}
                />
              ) : (
                renderActiveTestForm()
              )}
            </main>
          </div>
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
                NAWI OIML R-76 Test Report Automation Portal • Legal Metrology Division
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
          evaluationSession={evaluationSession}
          testResults={testResults}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}
    </div>
  );
}
