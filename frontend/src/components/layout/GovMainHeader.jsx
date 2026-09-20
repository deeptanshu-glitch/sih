import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Bell, 
  LogOut, 
  ChevronDown, 
  User, 
  ShieldCheck, 
  Building2, 
  FileCheck, 
  Menu, 
  X,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchNotifications, markNotificationAsRead } from '../../services/api';

export default function GovMainHeader({ isMobileNavOpen, setIsMobileNavOpen, onOpenReport }) {
  const { currentRole, currentUser, logout, switchRole } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function loadNotifs() {
      try {
        const res = await fetchNotifications();
        if (res && res.data) {
          setNotifications(res.data);
          setUnreadCount(res.unreadCount || 0);
        }
      } catch (err) {
        // quiet
      }
    }
    loadNotifs();
    const interval = setInterval(loadNotifs, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await markNotificationAsRead('all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      // quiet
    }
  };

  const roles = [
    { id: 'admin', label: 'Lab Administrator', desc: 'Full System & User Control', icon: ShieldCheck },
    { id: 'manufacturer', label: 'Manufacturer / Applicant', desc: 'Instrument & Application Submissions', icon: Building2 },
    { id: 'inspector', label: 'Testing Inspector', desc: 'OIML Testing & Verification Bench', icon: Scale },
    { id: 'approving_authority', label: 'Approving Authority', desc: 'Statutory Review & Certificate Issuance', icon: FileCheck },
  ];

  return (
    <header className="bg-[#003366] text-white select-none border-b border-blue-900 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger + Ashoka Emblem + Portal Identity */}
        <div className="flex items-center gap-3.5">
          {/* Mobile hamburger */}
          <button
            onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
            className="md:hidden p-2 rounded-md bg-[#002244] text-white hover:bg-[#001830] transition-all cursor-pointer border border-blue-800"
            title="Toggle Navigation Menu"
          >
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Emblem & Department Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-[#002244] border border-blue-400/40 p-1.5 flex flex-col items-center justify-center shadow-inner">
              <Scale className="w-6 h-6 text-amber-300" />
              <span className="text-[7px] font-black tracking-widest text-blue-100 uppercase">सत्यमेव जयते</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black tracking-tight text-white uppercase">
                  Department of Consumer Affairs
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF9933] text-slate-950 uppercase font-mono">
                  GIGW 3.0 / OIML R 76
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-blue-100">
                National Non-Automatic Weighing Instrument (NAWI) Model Approval Portal
              </p>
              <p className="hidden md:block text-[11px] text-blue-200">
                Statutory Regulatory System under Legal Metrology Act, 2009 & OIML International Standards
              </p>
            </div>
          </div>
        </div>

        {/* Right: Role Switcher + In-app Notifications + User Profile */}
        <div className="flex items-center gap-2.5">
          {/* Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => {
                setIsRoleSwitcherOpen(!isRoleSwitcherOpen);
                setIsProfileOpen(false);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#002244] hover:bg-[#001830] border border-blue-400/40 text-xs font-semibold text-white transition-all shadow-xs cursor-pointer"
              title="Switch Active Persona Role"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="hidden lg:inline text-blue-200 font-normal">Active Role:</span>
              <span className="font-bold text-amber-300 uppercase tracking-wide">
                {currentRole.replace('_', ' ')}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-blue-200" />
            </button>

            {isRoleSwitcherOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-lg border border-slate-300 bg-white text-slate-800 shadow-2xl z-50 p-2">
                <div className="px-2 py-1.5 border-b border-slate-200 mb-1">
                  <p className="text-xs font-bold text-[#003366] uppercase">Switch Role View</p>
                  <p className="text-[11px] text-slate-500">Preview portal capabilities for all 4 statutory roles</p>
                </div>
                <div className="space-y-1">
                  {roles.map((r) => {
                    const Icon = r.icon;
                    const isActive = currentRole === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => {
                          switchRole(r.id);
                          setIsRoleSwitcherOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#003366] text-white font-bold'
                            : 'hover:bg-blue-50 text-slate-700'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-[#003366]'}`} />
                        <div>
                          <p className="text-xs leading-tight">{r.label}</p>
                          <p className={`text-[10px] ${isActive ? 'text-blue-200' : 'text-slate-500'}`}>{r.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* In-app Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsProfileOpen(false);
                setIsRoleSwitcherOpen(false);
              }}
              className="relative p-2 rounded-md bg-[#002244] hover:bg-[#001830] border border-blue-400/40 text-white transition-all cursor-pointer shadow-xs"
              title="Statutory Alerts & Notifications"
            >
              <Bell className="w-4 h-4 text-blue-200" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-red-600 text-white text-[10px] font-black rounded-full border border-white animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg border border-slate-300 bg-white text-slate-800 shadow-2xl z-50 p-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[#003366]" />
                    <span className="text-xs font-bold text-[#003366] uppercase">Statutory Alerts ({notifications.length})</span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-blue-700 hover:underline font-semibold cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">No notifications present</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id || n._id}
                        className={`p-2.5 rounded border text-xs ${
                          n.isRead ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-blue-50/80 border-blue-300 text-slate-800 font-medium'
                        }`}
                      >
                        <p className="font-bold text-[#003366]">{n.title}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                          {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsRoleSwitcherOpen(false);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-md bg-[#002244] hover:bg-[#001830] border border-blue-400/40 text-white transition-all cursor-pointer shadow-xs"
            >
              <div className="w-7 h-7 rounded bg-[#FF9933] text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                {currentUser?.avatar || 'IN'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-white leading-tight truncate max-w-[130px]">
                  {currentUser?.name || currentUser?.email || 'Authorized User'}
                </p>
                <p className="text-[10px] text-blue-200 leading-tight truncate max-w-[130px]">
                  {currentUser?.roleTitle || 'Legal Metrologist'}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-blue-200" />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-lg border border-slate-300 bg-white text-slate-800 shadow-2xl z-50 p-3 text-xs">
                <div className="border-b border-slate-200 pb-2 mb-2">
                  <p className="font-bold text-[#003366] text-sm">{currentUser?.name || 'Authorized Officer'}</p>
                  <p className="text-slate-500 text-xs">{currentUser?.email}</p>
                  {currentUser?.organization && (
                    <p className="text-[#138808] font-semibold text-[11px] mt-1">{currentUser.organization}</p>
                  )}
                </div>

                <div className="text-[11px] text-slate-500 mb-3 space-y-1">
                  <p><span className="font-semibold text-slate-700">Designation:</span> {currentUser?.designation || currentUser?.roleTitle}</p>
                  <p><span className="font-semibold text-slate-700">Security:</span> Official Metrology Token Active</p>
                </div>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-rose-50 border border-rose-300 text-rose-800 hover:bg-rose-100 font-bold text-xs cursor-pointer transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout / End Session</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
