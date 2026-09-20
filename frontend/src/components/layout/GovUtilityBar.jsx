import React, { useState } from 'react';

export default function GovUtilityBar() {
  const [fontSize, setFontSize] = useState('normal'); // 'small', 'normal', 'large'
  const [highContrast, setHighContrast] = useState(false);
  const [language, setLanguage] = useState('en'); // 'en', 'hi'

  const handleFontSize = (size) => {
    setFontSize(size);
    if (size === 'small') {
      document.documentElement.style.fontSize = '14px';
    } else if (size === 'large') {
      document.documentElement.style.fontSize = '18px';
    } else {
      document.documentElement.style.fontSize = '16px';
    }
  };

  const handleContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    if (next) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  };

  return (
    <div className="bg-[#051E3C] text-slate-200 px-4 sm:px-8 py-1 text-xs border-b border-blue-950/60 flex flex-wrap justify-between items-center gap-2 select-none">
      <div className="flex items-center gap-2 text-[11px] sm:text-xs">
        <span className="font-bold text-white tracking-wider">भारत सरकार</span>
        <span className="text-slate-400">|</span>
        <span className="font-semibold text-slate-200">GOVERNMENT OF INDIA</span>
        <span className="hidden md:inline text-slate-400">•</span>
        <span className="hidden md:inline text-slate-300">Ministry of Consumer Affairs & Legal Metrology</span>
      </div>

      <div className="flex items-center gap-3 text-[11px]">
        {/* Skip to main content */}
        <a
          href="#main-content"
          className="hidden sm:inline text-slate-300 hover:text-white underline underline-offset-2"
        >
          Skip to main content
        </a>
        <span className="hidden sm:inline text-slate-500">|</span>

        {/* Font Size controls */}
        <div className="flex items-center gap-1 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-700">
          <button
            onClick={() => handleFontSize('small')}
            className={`px-1 font-bold ${fontSize === 'small' ? 'text-amber-400' : 'text-slate-300 hover:text-white'}`}
            title="Decrease font size"
          >
            A-
          </button>
          <span className="text-slate-500">|</span>
          <button
            onClick={() => handleFontSize('normal')}
            className={`px-1 font-bold ${fontSize === 'normal' ? 'text-amber-400' : 'text-slate-300 hover:text-white'}`}
            title="Default font size"
          >
            A
          </button>
          <span className="text-slate-500">|</span>
          <button
            onClick={() => handleFontSize('large')}
            className={`px-1 font-bold ${fontSize === 'large' ? 'text-amber-400' : 'text-slate-300 hover:text-white'}`}
            title="Increase font size"
          >
            A+
          </button>
        </div>

        {/* High Contrast Toggle */}
        <button
          onClick={handleContrast}
          className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-all cursor-pointer ${
            highContrast
              ? 'bg-amber-400 text-slate-950 font-bold border-amber-300'
              : 'bg-slate-800 text-slate-200 border-slate-700 hover:text-white'
          }`}
          title="Toggle High Contrast"
        >
          {highContrast ? 'Normal' : 'High Contrast'}
        </button>

        <span className="text-slate-500">|</span>

        {/* Language selector */}
        <div className="flex items-center gap-1 text-[11px] font-semibold">
          <button
            onClick={() => setLanguage('en')}
            className={`px-1.5 py-0.5 rounded cursor-pointer ${
              language === 'en' ? 'bg-[#003366] text-white border border-blue-400' : 'text-slate-300 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage('hi')}
            className={`px-1.5 py-0.5 rounded cursor-pointer ${
              language === 'hi' ? 'bg-[#003366] text-white border border-blue-400' : 'text-slate-300 hover:text-white'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>
    </div>
  );
}
