import React from 'react';
import { Scale } from 'lucide-react';

export default function GovMainHeader() {
  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 shadow-xs select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Side: National Emblem & Department Branding */}
        <div className="flex items-center gap-4">
          {/* National Emblem of India Placeholder */}
          <div className="flex-shrink-0 flex flex-col items-center justify-center p-1.5 bg-slate-50 border border-slate-300 rounded shadow-xs w-14 h-16 sm:w-16 sm:h-18">
            {/* Emblem Graphic */}
            <div className="relative flex flex-col items-center justify-center">
              <Scale className="w-7 h-7 sm:w-8 sm:h-8 text-[#004B87]" />
              <div className="w-5 h-0.5 bg-amber-500 mt-0.5 mb-0.5 rounded-full"></div>
            </div>
            <span className="text-[7.5px] sm:text-[8px] font-black tracking-widest text-[#004B87] uppercase text-center leading-none">
              सत्यमेव जयते
            </span>
          </div>

          {/* Department Titles */}
          <div className="flex flex-col justify-center">
            <h1 className="text-base sm:text-xl lg:text-2xl font-black text-[#004B87] tracking-tight uppercase leading-tight font-serif">
              DEPARTMENT OF LEGAL METROLOGY
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-gray-700 leading-snug">
              Ministry of Consumer Affairs, Food &amp; Public Distribution
            </p>
            <p className="text-[11px] sm:text-xs font-medium text-gray-500 leading-snug">
              Government of India
            </p>
          </div>
        </div>

        {/* Right Side: NAWI Badge & Portal System Branding */}
        <div className="flex items-center gap-3 sm:gap-3.5 self-start md:self-auto border-t md:border-t-0 pt-2 md:pt-0 border-slate-100">
          {/* Solid Blue Square Badge */}
          <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-[#004B87] rounded-md flex items-center justify-center shadow-md border-2 border-blue-900/20">
            <span className="text-white font-black text-lg sm:text-xl tracking-wider font-mono">
              NAWI
            </span>
          </div>

          {/* Portal Subtitle & Legal Reference */}
          <div className="flex flex-col justify-center max-w-sm">
            <h2 className="text-sm sm:text-base lg:text-lg font-bold text-[#004B87] leading-tight">
              Model Approval System
            </h2>
            <p className="text-[11px] sm:text-xs font-medium text-gray-600 leading-snug mt-0.5">
              Non-Automatic Weighing Instruments (NAWIs) Under Legal Metrology Act, 2009 &amp; OIML R76
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
