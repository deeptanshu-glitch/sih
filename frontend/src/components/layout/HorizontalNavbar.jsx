import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Scale,
  FileSpreadsheet,
  FlaskConical,
  BookOpen,
  History,
  FileCheck2,
  Clock,
  AlertTriangle,
  Award,
  CheckCircle,
  XCircle,
  Layers,
  FileText,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Building2,
  Menu,
  X,
  Languages,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HorizontalNavbar({
  activeTab,
  setActiveTab,
  onSelectTest,
  isMobileNavOpen,
  setIsMobileNavOpen
}) {
  const { currentRole, currentUser, logout } = useAuth();
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Role-based Navigation Configuration (Strictly mapped to authenticated backend role)
  const getNavLinks = (role) => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Directory & Access', icon: Users },
          { id: 'instruments', label: 'Instrument Registry', icon: Scale },
          { id: 'applications', label: 'Application Queue', icon: FileSpreadsheet },
          {
            id: 'evaluations',
            label: 'Evaluation Bench',
            icon: FlaskConical,
            dropdown: [
              { id: 'evaluations', label: 'Active Evaluation Sessions' },
              { id: 'rules', label: 'OIML R76 Rule Engine' },
            ]
          },
          { id: 'audit', label: 'Audit Trail', icon: History },
          { id: 'reports', label: 'Reports & Certificates', icon: FileCheck2 },
        ];

      case 'manufacturer':
        return [
          { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
          { id: 'my_instruments', label: 'My Registered Instruments', icon: Scale },
          { id: 'applications', label: 'Model Applications', icon: FileSpreadsheet },
          { id: 'track', label: 'Track Application Lifecycle', icon: Clock },
          { id: 'corrections', label: 'Correction Notices', icon: AlertTriangle },
          { id: 'certificates', label: 'Approved Certificates', icon: Award },
        ];

      case 'inspector':
        return [
          { id: 'dashboard', label: 'Testing Dashboard', icon: LayoutDashboard },
          { id: 'assigned', label: 'Assigned Evaluations', icon: Layers },
          {
            id: 'testing',
            label: 'Test Suite Bench',
            icon: FlaskConical,
            dropdown: [
              { id: 'testing', label: 'OIML Verification Bench', testId: 'accuracy' },
              { id: 'compliance', label: 'Compliance & Summary' }
            ]
          },
          { id: 'compliance', label: 'Compliance Summary', icon: CheckCircle },
          { id: 'completed', label: 'Completed Inspections', icon: FileCheck2 },
        ];

      case 'approving_authority':
        return [
          { id: 'dashboard', label: 'Statutory Dashboard', icon: LayoutDashboard },
          { id: 'pending_review', label: 'Review Queue', icon: Clock },
          { id: 'approved', label: 'Approved Models', icon: Award },
          { id: 'rejected', label: 'Rejected Applications', icon: XCircle },
          { id: 'certificates', label: 'Official Certificates', icon: FileText },
        ];

      default:
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }
        ];
    }
  };

  const navLinks = getNavLinks(currentRole);

  const handleLinkClick = (item) => {
    if (item.dropdown) {
      setOpenDropdown(openDropdown === item.id ? null : item.id);
    } else {
      setActiveTab(item.id);
      setOpenDropdown(null);
    }
  };

  const handleSubItemClick = (subItem) => {
    setActiveTab(subItem.id);
    if (subItem.testId && onSelectTest) {
      onSelectTest(subItem.testId);
    }
    setOpenDropdown(null);
  };

  return (
    <nav className="bg-[#003366] text-white border-b-2 border-blue-900 shadow-md select-none sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12">
          
          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="p-1.5 rounded text-white hover:bg-[#002244] focus:outline-none"
              title="Toggle Menu"
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Left / Center: Navigation Links with White Icons */}
          <div className="hidden md:flex items-center space-x-1" ref={dropdownRef}>
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || (item.dropdown && item.dropdown.some(d => d.id === activeTab));
              const hasDropdown = !!item.dropdown;
              const isDropdownOpen = openDropdown === item.id;

              return (
                <div key={item.id} className="relative">
                  <button
                    onClick={() => handleLinkClick(item)}
                    className={`flex items-center gap-1.5 px-3 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                      isActive
                        ? 'border-[#FF9933] bg-[#002244] text-white'
                        : 'border-transparent text-slate-100 hover:bg-[#002244] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                    <span>{item.label}</span>
                    {hasDropdown && (
                      <ChevronDown className={`w-3 h-3 text-white transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {hasDropdown && isDropdownOpen && (
                    <div className="absolute left-0 mt-0.5 w-56 rounded-b shadow-xl bg-[#002244] border border-blue-900 py-1 z-50">
                      {item.dropdown.map((sub) => (
                        <button
                          key={sub.id + (sub.testId || '')}
                          onClick={() => handleSubItemClick(sub)}
                          className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                            activeTab === sub.id
                              ? 'bg-[#003366] text-amber-300 font-bold'
                              : 'text-slate-100 hover:bg-[#001830] hover:text-white'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-300"></span>
                          <span>{sub.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right-Aligned Controls: Language Selector & Verified User Session */}
          <div className="flex items-center gap-3 ml-auto" ref={profileRef}>
            
            {/* Language Selector Dropdown (White Box) */}
            <div className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-blue-200 hidden sm:inline" />
              <select
                value={selectedLanguage}
                onChange={(e) => {
                  setSelectedLanguage(e.target.value);
                  if (e.target.value === 'hi') {
                    alert('हिंदी भाषा विकल्प सक्रिय किया गया (Hindi Language Enabled)');
                  }
                }}
                className="bg-white text-slate-900 text-xs font-bold px-2.5 py-1 rounded border border-slate-300 shadow-xs focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                title="Select Portal Display Language"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>

            {/* Verified User Profile Pill (No Fake Role Switcher) */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 px-3 py-1 bg-white hover:bg-slate-100 text-[#003366] rounded font-bold text-xs shadow-xs border border-slate-200 transition-all cursor-pointer"
                title="Authenticated User Profile"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></div>
                <span className="hidden lg:inline capitalize">
                  {currentUser?.name || currentUser?.email || 'Officer'}
                </span>
                <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 text-[#003366] rounded font-mono font-bold uppercase">
                  {currentRole.replace('_', ' ')}
                </span>
                <ChevronDown className="w-3 h-3 text-[#003366]" />
              </button>

              {/* User Profile & Logout Popover */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-md border border-slate-300 bg-white text-slate-800 shadow-2xl z-50 p-3 text-xs">
                  <div className="border-b border-slate-200 pb-2.5 mb-2.5">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-[#003366] text-white flex items-center justify-center font-black text-xs">
                        {currentUser?.avatar || 'IN'}
                      </div>
                      <div>
                        <p className="font-bold text-[#003366] text-sm leading-tight">
                          {currentUser?.name || 'Authorized Officer'}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {currentUser?.email || 'officer@doca.gov.in'}
                        </p>
                      </div>
                    </div>
                    {currentUser?.organization && (
                      <p className="text-[11px] text-emerald-800 font-semibold mt-1">
                        {currentUser.organization}
                      </p>
                    )}
                  </div>

                  <div className="bg-slate-50 p-2 rounded border border-slate-200 text-[11px] text-slate-600 mb-3 space-y-1">
                    <p>
                      <span className="font-bold text-slate-700">Verified Role:</span>{' '}
                      <span className="text-[#003366] font-bold uppercase">{currentRole.replace('_', ' ')}</span>
                    </p>
                    <p>
                      <span className="font-bold text-slate-700">Designation:</span>{' '}
                      {currentUser?.designation || currentUser?.roleTitle || 'Legal Metrology Officer'}
                    </p>
                    <p>
                      <span className="font-bold text-slate-700">Auth Status:</span>{' '}
                      <span className="text-emerald-700 font-bold">Secure JWT Active</span>
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition-colors cursor-pointer border border-rose-200"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out of Session</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileNavOpen && (
          <div className="md:hidden py-2 space-y-1 border-t border-blue-900 animate-in fade-in duration-150 bg-[#002244]">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <div key={item.id}>
                  <button
                    onClick={() => {
                      if (!item.dropdown) {
                        setActiveTab(item.id);
                        setIsMobileNavOpen(false);
                      } else {
                        setOpenDropdown(openDropdown === item.id ? null : item.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded text-left transition-all ${
                      isActive
                        ? 'bg-[#003366] text-amber-300 border-l-4 border-l-[#FF9933] font-bold'
                        : 'text-slate-100 hover:bg-[#001830]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-white" />
                      <span>{item.label}</span>
                    </div>
                    {item.dropdown && (
                      <ChevronDown className={`w-3 h-3 text-white ${openDropdown === item.id ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {item.dropdown && openDropdown === item.id && (
                    <div className="pl-6 pr-2 py-1 space-y-1 bg-[#001830]">
                      {item.dropdown.map((sub) => (
                        <button
                          key={sub.id + (sub.testId || '')}
                          onClick={() => {
                            setActiveTab(sub.id);
                            if (sub.testId && onSelectTest) onSelectTest(sub.testId);
                            setIsMobileNavOpen(false);
                          }}
                          className="w-full text-left py-1.5 px-2 text-xs text-slate-200 hover:text-white"
                        >
                          • {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 border-t border-blue-900 px-3">
              <button
                onClick={() => {
                  setIsMobileNavOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 rounded bg-rose-600 text-white font-bold text-xs"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </nav>
  );
}
