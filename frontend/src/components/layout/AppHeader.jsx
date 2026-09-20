import React, { useState } from 'react';
import { 
  Building2, 
  FlaskConical, 
  Stamp, 
  ShieldAlert, 
  FileText, 
  LogOut, 
  User, 
  ChevronDown,
  Scale,
  Sparkles,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AppHeader({ onOpenReport, activeApplication }) {
  const { currentRole, currentUser, switchRole, allPersonas, logout } = useAuth();
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const notifications = [
    {
      id: 1,
      title: 'Application Under Statutory Review',
      detail: 'Model DS-215 submitted for final approval review.',
      time: '10 mins ago',
      type: 'info',
    },
    {
      id: 2,
      title: 'OIML Test Observation Recorded',
      detail: 'Repeatability Test completed with PASS determination.',
      time: '1 hour ago',
      type: 'success',
    },
    {
      id: 3,
      title: 'Correction Request Issued',
      detail: 'Model BBA231 requires Tare mechanism re-verification.',
      time: 'Yesterday',
      type: 'warning',
    },
  ];

  const roleList = [
    { key: 'applicant', label: '1. Applicant / Manufacturer', icon: Building2, desc: 'Model registration & tracking' },
    { key: 'evaluator', label: '2. Legal Metrology Officer', icon: FlaskConical, desc: 'Technical testing & observation' },
    { key: 'reviewer', label: '3. Approving Authority', icon: Stamp, desc: 'Statutory review & decisions' },
    { key: 'admin', label: '4. System Administrator', icon: ShieldAlert, desc: 'System governance & rule configs' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#D9E0EA] shadow-xs">
      {/* Top Tricolor Strip */}
      <div className="h-1 w-full bg-linear-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

      {/* Top Indian Government Bar */}
      <div className="bg-[#082A5E] text-white px-6 py-1.5 text-xs flex justify-between items-center border-b border-[#0B3A82]">
        <div className="flex items-center gap-2">
          <span className="font-semibold tracking-wide">GOVERNMENT OF INDIA</span>
          <span className="text-blue-300">•</span>
          <span className="text-blue-200">Ministry of Consumer Affairs, Food & Public Distribution</span>
          <span className="text-blue-300">•</span>
          <span className="text-white font-medium">Directorate of Legal Metrology</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-blue-200">
          <span>Legal Metrology Act, 2009 & OIML R 76-1:2006</span>
          <span className="text-blue-400">|</span>
          <span className="flex items-center gap-1.5 font-mono text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Portal Online (IST)
          </span>
        </div>
      </div>

      {/* Main Official Header Bar */}
      <div className="px-6 py-3 flex items-center justify-between">
        {/* Left: National Emblem Placeholder & Portal Identity */}
        <div className="flex items-center gap-3.5">
          {/* Government Emblem Symbol Placeholder */}
          <div className="w-11 h-11 rounded-lg bg-[#0B3A82] text-white flex flex-col items-center justify-center shadow-xs border border-[#082A5E]">
            <Scale className="w-6 h-6 text-amber-300" />
            <span className="text-[7px] font-bold uppercase tracking-wider text-blue-100">सत्यमेव जयते</span>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold text-[#172033] tracking-tight">
                National Legal Metrology Model Approval Portal
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB] uppercase font-mono">
                NAWI OIML R-76
              </span>
            </div>
            <p className="text-xs text-[#667085] font-medium">
              Non-Automatic Weighing Instruments — Model Approval & Statutory Evaluation System
            </p>
          </div>
        </div>

        {/* Right: Quick Role Switcher + Report Hub + Notifications + User Profile */}
        <div className="flex items-center gap-3">
          {/* Quick Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#D9E0EA] bg-[#F5F7FA] text-xs font-semibold text-[#172033] hover:bg-white hover:border-[#0B3A82] transition-all shadow-xs"
              title="Switch role persona for testing and inspection"
            >
              <span className="text-[#667085] font-normal">Active Role:</span>
              <span className="px-2 py-0.5 rounded font-bold text-[11px] bg-[#0B3A82] text-white">
                {currentUser.roleTitle}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#667085]" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-lg border border-[#D9E0EA] bg-white p-2 shadow-xl z-50">
                <div className="px-3 py-1.5 border-b border-[#D9E0EA] text-[11px] font-bold uppercase tracking-wider text-[#0B3A82]">
                  Select Portal Role (4 Distinct Roles)
                </div>
                <div className="mt-1 space-y-1">
                  {roleList.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentRole === item.key;
                    return (
                      <button
                        key={item.key}
                        onClick={() => {
                          switchRole(item.key);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-md text-xs transition-all text-left ${
                          isActive
                            ? 'bg-[#EAF2FF] text-[#0B3A82] font-bold border border-[#BED7FB]'
                            : 'text-[#172033] hover:bg-[#F5F7FA]'
                        }`}
                      >
                        <div className={`p-1.5 rounded bg-white border border-[#D9E0EA] ${isActive ? 'text-[#0B3A82]' : 'text-[#667085]'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-xs leading-tight">{item.label}</p>
                          <p className="text-[10px] text-[#667085] mt-0.5">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Official Report Hub Trigger */}
          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#0B3A82] bg-[#0B3A82] text-white hover:bg-[#082A5E] text-xs font-semibold transition-all shadow-xs"
            title="Open Official OIML Evaluation Report & Certificate Hub"
          >
            <FileText className="w-3.5 h-3.5 text-blue-200" />
            <span>OIML Report Hub</span>
          </button>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className="relative p-2 rounded-md border border-[#D9E0EA] bg-[#F5F7FA] text-[#172033] hover:bg-white transition-all shadow-xs"
              title="View statutory alerts and updates"
            >
              <Bell className="w-4 h-4 text-[#0B3A82]" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B3261E]"></span>
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-lg border border-[#D9E0EA] bg-white p-3 shadow-xl z-50">
                <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2 mb-2">
                  <span className="text-xs font-bold text-[#0B3A82] uppercase">Notifications & Alerts</span>
                  <button onClick={() => setIsNotificationOpen(false)} className="text-[#667085] hover:text-[#172033]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-2 rounded bg-[#F5F7FA] border border-[#D9E0EA] text-xs">
                      <p className="font-semibold text-[#172033]">{n.title}</p>
                      <p className="text-[11px] text-[#667085] mt-0.5">{n.detail}</p>
                      <span className="text-[10px] text-[#0B3A82] font-mono mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info Pill */}
          <div className="relative">
            <button
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-md border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white transition-all"
            >
              <div className="w-7 h-7 rounded bg-[#0B3A82] text-white font-bold text-xs flex items-center justify-center">
                {currentUser.avatar}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-[#172033] leading-tight truncate max-w-[130px]">
                  {currentUser.name}
                </p>
                <p className="text-[10px] text-[#667085] leading-tight truncate max-w-[130px]">
                  {currentUser.roleTitle}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#667085]" />
            </button>

            {isProfileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-lg border border-[#D9E0EA] bg-white p-3 shadow-xl z-50 text-xs">
                <div className="border-b border-[#D9E0EA] pb-2 mb-2">
                  <p className="font-bold text-[#172033]">{currentUser.name}</p>
                  <p className="text-[#667085] text-[11px]">{currentUser.email}</p>
                  <p className="text-[#0B3A82] font-semibold text-[10px] mt-0.5">{currentUser.organization}</p>
                </div>
                {currentUser.licenseNumber && (
                  <div className="p-2 rounded bg-[#EAF2FF] border border-[#BED7FB] mb-2 font-mono text-[10px] text-[#0B3A82]">
                    License No: {currentUser.licenseNumber}
                  </div>
                )}
                <div className="text-[10px] text-[#667085] mb-2">
                  National Metrology Single Sign-On (SSO) Active
                </div>
                <button
                  onClick={() => {
                    setIsProfileDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-[#FDF2F2] border border-[#F8B4B4] text-[#9B1C1C] hover:bg-[#FDE8E8] font-bold text-xs cursor-pointer transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out / Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
