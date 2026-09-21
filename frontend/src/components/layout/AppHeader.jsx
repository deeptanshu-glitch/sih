import React, { useState } from 'react';
import { 
  FileText, 
  LogOut, 
  User, 
  ChevronDown,
  Scale,
  Bell,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AppHeader({ onOpenReport, activeApplication }) {
  const { currentRole, currentUser, logout } = useAuth();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const userDisplayName = currentUser?.name || currentUser?.email || 'Authenticated User';
  const userRoleTitle = currentUser?.roleTitle || currentRole?.toUpperCase() || 'User';

  // Derive notifications dynamically based on active user and applications list
  const userNotifications = React.useMemo(() => {
    if (!currentUser) return [];
    
    // Filter apps relevant to current user
    const myApps = Array.isArray(activeApplication) 
      ? activeApplication 
      : [];

    const notes = [];
    myApps.forEach((app, idx) => {
      if (app.status === 'CORRECTION_REQUIRED') {
        notes.push({
          id: `corr-${app.id || idx}`,
          title: 'Action Required: Correction Issued',
          detail: `Model ${app.modelName || app.instrument?.modelName || 'Scale'} requires rectification response.`,
          time: 'Active',
          type: 'warning',
        });
      } else if (app.status === 'APPROVED' || app.status === 'PASS') {
        notes.push({
          id: `appr-${app.id || idx}`,
          title: 'Pattern Approval Certificate Issued',
          detail: `Model ${app.modelName || app.instrument?.modelName || 'Scale'} approved under OIML R-76.`,
          time: 'Completed',
          type: 'success',
        });
      } else if (app.status === 'UNDER_EVALUATION' || app.status === 'IN_PROGRESS') {
        notes.push({
          id: `eval-${app.id || idx}`,
          title: 'Laboratory Testing In Progress',
          detail: `OIML R-76 statutory verification ongoing for ${app.modelName || 'instrument'}.`,
          time: 'In Progress',
          type: 'info',
        });
      }
    });

    if (notes.length === 0) {
      notes.push({
        id: 'welcome-1',
        title: 'Welcome to National Metrology Portal',
        detail: `Authenticated as ${userDisplayName} (${userRoleTitle}).`,
        time: 'Just now',
        type: 'info',
      });
    }

    return notes;
  }, [currentUser, activeApplication, userDisplayName, userRoleTitle]);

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
        {/* Left: National Emblem Symbol Placeholder & Portal Identity */}
        <div className="flex items-center gap-3.5">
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

        {/* Right: User Role Badge + Report Hub + Notifications + User Profile */}
        <div className="flex items-center gap-3">
          {/* Role Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#BED7FB] bg-[#EAF2FF] text-xs font-semibold text-[#0B3A82]">
            <span className="text-[#667085] font-normal">Role:</span>
            <span className="font-bold text-[11px] uppercase tracking-wider">
              {userRoleTitle}
            </span>
          </div>

          {/* Official Report Hub Trigger */}
          <button
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#0B3A82] bg-[#0B3A82] text-white hover:bg-[#082A5E] text-xs font-semibold transition-all shadow-xs cursor-pointer"
            title="Open Official OIML Evaluation Report & Certificate Hub"
          >
            <FileText className="w-3.5 h-3.5 text-blue-200" />
            <span>OIML Report Hub</span>
          </button>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className="relative p-2 rounded-md border border-[#D9E0EA] bg-[#F5F7FA] text-[#172033] hover:bg-white transition-all shadow-xs cursor-pointer"
              title="View statutory alerts and updates"
            >
              <Bell className="w-4 h-4 text-[#0B3A82]" />
              {userNotifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B3261E]"></span>
              )}
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-lg border border-[#D9E0EA] bg-white p-3 shadow-xl z-50">
                <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2 mb-2">
                  <span className="text-xs font-bold text-[#0B3A82] uppercase">Notifications ({userNotifications.length})</span>
                  <button onClick={() => setIsNotificationOpen(false)} className="text-[#667085] hover:text-[#172033] cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {userNotifications.map((n) => (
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
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-md border border-[#D9E0EA] bg-[#F5F7FA] hover:bg-white transition-all cursor-pointer"
            >
              <div className="w-7 h-7 rounded bg-[#0B3A82] text-white font-bold text-xs flex items-center justify-center">
                {currentUser?.avatar || 'U'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-[#172033] leading-tight truncate max-w-[130px]">
                  {userDisplayName}
                </p>
                <p className="text-[10px] text-[#667085] leading-tight truncate max-w-[130px]">
                  {userRoleTitle}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#667085]" />
            </button>

            {isProfileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-lg border border-[#D9E0EA] bg-white p-3 shadow-xl z-50 text-xs">
                <div className="border-b border-[#D9E0EA] pb-2 mb-2">
                  <p className="font-bold text-[#172033]">{userDisplayName}</p>
                  <p className="text-[#667085] text-[11px]">{currentUser?.email || ''}</p>
                  {currentUser?.organization && (
                    <p className="text-[#0B3A82] font-semibold text-[10px] mt-0.5">{currentUser.organization}</p>
                  )}
                </div>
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
