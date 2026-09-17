import React from 'react';
import { Scale, ShieldCheck, FileSpreadsheet, RefreshCw, Award } from 'lucide-react';

export default function Header({ evaluationSession, onResetSession, onOpenReport }) {
  return (
    <header className="bg-slate-900/90 backdrop-blur border-b border-slate-800 sticky top-0 z-40 px-6 py-3.5 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Metrology Badge */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-2">
                NAWI R-76 Test & Report Suite
                <span className="text-xs bg-indigo-950 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-700/50">
                  OIML R 76-1:2006
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400">
              Department of Consumer Affairs (DoCA) • Legal Metrology (General) Rules 2011 • Member 4 Report Engine
            </p>
          </div>
        </div>

        {/* Active Session Status & Actions */}
        <div className="flex items-center gap-3">
          {evaluationSession ? (
            <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-1.5 text-xs">
              <div className="flex flex-col">
                <span className="text-slate-400 font-medium">Active Instrument:</span>
                <span className="font-semibold text-slate-100 max-w-[180px] truncate">
                  {evaluationSession.instrument?.modelName || 'Selected Scale'}
                </span>
              </div>
              <div className="h-6 w-px bg-slate-700 mx-1" />
              <div className="flex flex-col">
                <span className="text-slate-400 font-medium">Evaluation:</span>
                <span className="font-semibold text-cyan-400 uppercase tracking-wider text-[11px]">
                  {evaluationSession.evaluationType?.replace(/_/g, ' ') || 'Initial'}
                </span>
              </div>
              
              {/* Member 4 Direct Report Action */}
              <button
                type="button"
                onClick={onOpenReport}
                className="ml-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold shadow transition-all"
                title="Open Official OIML R-76 Certificate & Report Hub"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Certificate & Reports</span>
              </button>

              <button
                onClick={onResetSession}
                className="p-1.5 rounded-md hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Change Instrument / Reset Session"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-amber-400/90 bg-amber-950/40 border border-amber-800/50 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Session Setup Required</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
