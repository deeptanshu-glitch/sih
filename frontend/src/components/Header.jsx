import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, Award, Shield, User, ChevronDown, Check, UserCircle2 } from 'lucide-react';

export const ROLES_CONFIG = {
  applicant: {
    id: 'applicant',
    name: 'Rajesh Mehta',
    org: 'Essae-Teraoka Pvt Ltd',
    roleTitle: 'Applicant / Manufacturer',
    badge: 'Applicant / Manufacturer',
  },
  tester: {
    id: 'tester',
    name: 'R. Kumar',
    org: 'Legal Metrology Physical Testing Lab',
    roleTitle: 'Testing Engineer',
    badge: 'Testing Engineer',
  },
  reviewer: {
    id: 'reviewer',
    name: 'Dr. V. K. Sharma',
    org: 'Pattern Approval Directorate (DoCA)',
    roleTitle: 'Reviewer / Officer',
    badge: 'Reviewer / Officer',
  },
  admin: {
    id: 'admin',
    name: 'S. N. Pillai',
    org: 'Central Metrology Operations',
    roleTitle: 'Lab Administrator / Admin',
    badge: 'Lab Administrator',
  },
};

export default function Header({
  evaluationSession,
  onResetSession,
  onOpenReport,
  currentRole = 'tester',
  onRoleChange,
}) {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentUser = ROLES_CONFIG[currentRole] || ROLES_CONFIG.tester;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setRoleDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-slate-300 shadow-sm sticky top-0 z-40">
      {/* Tricolor Ribbon */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#FF9933]"></div>
        <div className="flex-1 bg-white"></div>
        <div className="flex-1 bg-[#138808]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: National Emblem & Ministry Branding */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3">
            {/* Ashoka Emblem SVG */}
            <div className="w-12 h-14 flex-shrink-0 flex flex-col items-center justify-center">
              <svg
                viewBox="0 0 100 120"
                className="w-10 h-12 text-slate-800"
                fill="currentColor"
                aria-label="Lion Capital of Ashoka - State Emblem of India"
              >
                <path d="M50,8 C43,8 38,13 38,20 C38,23 39,26 41,28 C36,30 33,35 33,41 C33,48 37,53 43,55 C43,58 40,62 36,65 C32,68 30,73 30,78 L70,78 C70,73 68,68 64,65 C60,62 57,58 57,55 C63,53 67,48 67,41 C67,35 64,30 59,28 C61,26 62,23 62,20 C62,13 57,8 50,8 Z" opacity="0.9" />
                <rect x="25" y="80" width="50" height="7" rx="1" fill="#003366" />
                <circle cx="50" cy="83.5" r="3" fill="#ffffff" />
                <path d="M22,90 L78,90 L74,97 L26,97 Z" fill="#003366" />
                <text x="50" y="112" textAnchor="middle" fontSize="10" fontWeight="bold" fontFamily="serif" fill="#1e293b">
                  सत्यमेव जयते
                </text>
              </svg>
            </div>

            <div className="border-l border-slate-300 pl-3">
              <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                भारत सरकार | Government of India
              </div>
              <h1 className="font-bold text-base sm:text-lg text-[#003366] tracking-tight leading-tight">
                Department of Consumer Affairs (DoCA)
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-semibold text-slate-700">
                  Legal Metrology Division
                </span>
                <span className="text-[9px] bg-slate-100 text-[#003366] font-bold px-1.5 py-0.2 border border-slate-300 rounded-[2px]">
                  OIML R 76-1:2006
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: User Profile & Role Switcher + Session Controls */}
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {/* Active Testing Bench Badge if Testing role has active session */}
          {currentRole === 'tester' && evaluationSession && (
            <div className="hidden xl:flex items-center gap-2 bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2.5 py-1 text-xs">
              <span className="text-[10px] text-slate-500 font-bold uppercase">Active Test:</span>
              <span className="font-bold text-slate-900 max-w-[130px] truncate text-[11px]">
                {evaluationSession.instrument?.modelName}
              </span>
              <button
                type="button"
                onClick={onResetSession}
                className="p-1 hover:bg-slate-200 text-slate-600 rounded-[2px]"
                title="Switch Tested Model"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* User Profile & Role Switcher Component */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-2 bg-[#F8F9FA] hover:bg-slate-100 border border-slate-300 rounded-[2px] p-1.5 sm:px-3 sm:py-1.5 text-xs transition-colors cursor-pointer shadow-xs"
              title="Click to Switch Role & View"
            >
              {/* User Avatar */}
              <div className="w-7 h-7 rounded-[2px] bg-[#003366] text-white flex items-center justify-center font-bold text-xs">
                <User className="w-4 h-4" />
              </div>

              {/* User Name & Role Badge */}
              <div className="text-left hidden sm:block">
                <div className="font-bold text-slate-900 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] font-bold text-[#003366] mt-0.5">
                  [{currentUser.badge}]
                </div>
              </div>

              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${roleDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu for RBAC Role Switching */}
            {roleDropdownOpen && (
              <div className="absolute right-0 mt-1 w-64 bg-white border border-slate-300 rounded-[2px] shadow-xl z-50 py-1 text-xs animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 bg-slate-50 border-b border-slate-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Switch Stakeholder Role
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Preview role-specific portal dashboards
                  </div>
                </div>

                <div className="py-1">
                  {Object.values(ROLES_CONFIG).map((role) => {
                    const isSelected = currentRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => {
                          onRoleChange(role.id);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-[#EBF3FB] text-[#003366] font-bold'
                            : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-xs">{role.roleTitle}</div>
                          <div className="text-[10px] text-slate-500">{role.name}</div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#003366]" />}
                      </button>
                    );
                  })}
                </div>

                <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-500 italic">
                  Strict GIGW 3.0 Role Access Protocol
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
