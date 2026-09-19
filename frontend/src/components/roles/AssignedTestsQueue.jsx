import React from 'react';
import { Briefcase, Play, CheckCircle2, Clock, Scale } from 'lucide-react';

export default function AssignedTestsQueue({
  assignedInstruments,
  activeInstrumentId,
  onSelectInstrumentForTesting,
}) {
  return (
    <div className="bg-white border border-slate-300 rounded-[2px] p-4 shadow-sm space-y-3 mb-5">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-[#003366]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366]">
            My Assigned Tests (Testing Engineer Queue)
          </h3>
        </div>
        <span className="text-xs text-slate-600 font-semibold">
          {assignedInstruments.length} Instrument(s) in Workbench
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {assignedInstruments.map((item) => {
          const id = item.id || item._id;
          const isActive = activeInstrumentId === id;

          return (
            <div
              key={id}
              className={`rounded-[2px] p-3 border transition-all text-xs flex flex-col justify-between ${
                isActive
                  ? 'bg-[#EBF3FB] border-[#003366] ring-1 ring-[#003366]'
                  : 'bg-[#F8F9FA] border-slate-300 hover:border-slate-400'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-1 mb-1">
                  <span className="font-bold text-slate-900 truncate">
                    {item.modelName || item.instrument?.modelName}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-[2px] bg-slate-200 text-slate-800 border border-slate-300">
                    Class {item.accuracyClass || item.instrument?.accuracyClass}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mb-2">
                  Max: {item.maxCapacity || item.instrument?.maxCapacity}g • e: {item.verificationScaleInterval || item.instrument?.verificationScaleInterval}g
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="text-[10px] font-bold text-slate-600">
                  Status: <span className="text-[#003366]">{item.status || 'Under Testing'}</span>
                </span>

                <button
                  type="button"
                  onClick={() => onSelectInstrumentForTesting(item)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-[2px] transition-colors flex items-center gap-1 ${
                    isActive
                      ? 'bg-[#003366] text-white'
                      : 'bg-white hover:bg-slate-200 text-slate-800 border border-slate-300'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isActive ? 'Active Bench' : 'Load Bench'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
