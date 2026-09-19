import React from 'react';
import { RefreshCw, Award, CheckCircle2, Shield } from 'lucide-react';

export default function Header({ evaluationSession, onResetSession, onOpenReport }) {
  return (
    <header className="bg-white border-b border-slate-300 shadow-sm sticky top-0 z-40">
      {/* Tricolor Ribbon */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#FF9933]"></div>
        <div className="flex-1 bg-white"></div>
        <div className="flex-1 bg-[#138808]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: National Emblem & Ministry Branding */}
        <div className="flex items-center gap-4">
          {/* Ashoka Emblem Placeholder / SVG */}
          <div className="flex items-center gap-3">
            <div className="w-14 h-16 flex-shrink-0 flex flex-col items-center justify-center">
              <svg
                viewBox="0 0 100 120"
                className="w-12 h-14 text-slate-800"
                fill="currentColor"
                aria-label="Lion Capital of Ashoka - State Emblem of India"
              >
                {/* Stylized Lion Capital of Ashoka */}
                <path d="M50,8 C43,8 38,13 38,20 C38,23 39,26 41,28 C36,30 33,35 33,41 C33,48 37,53 43,55 C43,58 40,62 36,65 C32,68 30,73 30,78 L70,78 C70,73 68,68 64,65 C60,62 57,58 57,55 C63,53 67,48 67,41 C67,35 64,30 59,28 C61,26 62,23 62,20 C62,13 57,8 50,8 Z" opacity="0.9" />
                <rect x="25" y="80" width="50" height="7" rx="1" fill="#003366" />
                {/* Ashoka Chakra in base */}
                <circle cx="50" cy="83.5" r="3" fill="#ffffff" />
                <path d="M22,90 L78,90 L74,97 L26,97 Z" fill="#003366" />
                <text x="50" y="112" textAnchor="middle" fontSize="10" fontWeight="bold" fontFamily="serif" fill="#1e293b">
                  सत्यमेव जयते
                </text>
              </svg>
            </div>

            <div className="border-l border-slate-300 pl-3">
              <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                भारत सरकार | Government of India
              </div>
              <h1 className="font-bold text-lg sm:text-xl text-[#003366] tracking-tight leading-tight">
                Department of Consumer Affairs (DoCA)
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="text-xs font-semibold text-slate-700">
                  Legal Metrology Division
                </span>
                <span className="text-[10px] bg-slate-100 text-[#003366] font-bold px-2 py-0.5 border border-slate-300 rounded-[2px]">
                  OIML R 76-1:2006 Standard
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: National Initiatives Badges & Session Controls */}
        <div className="flex items-center gap-4 flex-wrap justify-end">
          {/* Digital India & Swachh Bharat Branding */}
          <div className="hidden lg:flex items-center gap-3 border-r border-slate-300 pr-4">
            <div className="text-center px-2 py-1 bg-slate-50 border border-slate-200 rounded-[2px]">
              <span className="block text-[11px] font-black text-[#003366] tracking-wider">
                Digital India
              </span>
              <span className="block text-[8px] text-slate-500 font-bold uppercase">
                Power To Empower
              </span>
            </div>
            <div className="text-center px-2 py-1 bg-slate-50 border border-slate-200 rounded-[2px]">
              <span className="block text-[11px] font-black text-[#138808] tracking-wider">
                स्वच्छ भारत
              </span>
              <span className="block text-[8px] text-slate-500 font-bold">
                एक कदम स्वच्छता की ओर
              </span>
            </div>
          </div>

          {/* Active Session Status & Actions */}
          {evaluationSession ? (
            <div className="flex items-center gap-2 bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-3 py-1.5 text-xs">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Model Under Test:</span>
                <span className="font-bold text-slate-900 max-w-[170px] truncate">
                  {evaluationSession.instrument?.modelName || 'Standard Scale'}
                </span>
              </div>

              <div className="h-7 w-px bg-slate-300 mx-1" />

              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Type:</span>
                <span className="font-bold text-[#003366] text-[11px] uppercase truncate">
                  {evaluationSession.evaluationType?.replace(/_/g, ' ') || 'Initial'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 ml-2">
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#003366] hover:bg-[#002244] text-white text-[11px] font-bold rounded-[2px] transition-colors shadow-sm"
                  title="Generate Official OIML R-76 Certificate"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Certificate & Reports</span>
                </button>

                <button
                  type="button"
                  onClick={onResetSession}
                  className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-[2px] transition-colors"
                  title="Reset Evaluation Session"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-amber-50 border border-amber-300 px-3 py-2 rounded-[2px]">
              <Shield className="w-4 h-4 text-amber-700" />
              <span>Session Setup Required</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
