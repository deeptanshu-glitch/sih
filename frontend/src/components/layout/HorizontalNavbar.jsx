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
  LogIn,
  LogOut,
  ShieldCheck,
  Building2,
  ArrowRight,
  Menu,
  X,
  Languages
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HorizontalNavbar({
  activeTab,
  setActiveTab,
  onSelectTest,
  isMobileNavOpen,
  setIsMobileNavOpen
}) {
  const { currentRole, currentUser, logout, switchRole } = useAuth();
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isRoleProfileOpen, setIsRoleProfileOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsRoleProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roles = [
    { id: 'admin', label: 'Lab Administrator', desc: 'Full System & User Directory', icon: ShieldCheck },
    { id: 'manufacturer', label: 'Manufacturer / Applicant', desc: 'Instruments & Application Submissions', icon: Building2 },
    { id: 'inspector', label: 'Testing Inspector', desc: 'OIML Verification Bench & Test Suite', icon: Scale },
    { id: 'approving_authority', label: 'Approving Authority', desc: 'Statutory Review & Certificate Issuance', icon: FileCheck2 },
  ];

  // Role-based Navigation Configuration
  const getNavLinks = (role) => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Directory', icon: Users },
          { id: 'instruments', label: 'Instrument Registry', icon: Scale },
          { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
          {
            id: 'evaluations',
            label: 'Evaluation & Tests',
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
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'my_instruments', label: 'My Instruments', icon: Scale },
          { id: 'applications', label: 'Model Applications', icon: FileSpreadsheet },
          { id: 'track', label: 'Track Status', icon: Clock },
          { id: 'corrections', label: 'Correction Notices', icon: AlertTriangle },
          { id: 'certificates', label: 'Approved Certificates', icon: Award },
        ];

      case 'inspector':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'assigned', label: 'Assigned Evaluations', icon: Layers },
          {
            id: 'testing',
            label: 'Test Suite',
            icon: FlaskConical,
            dropdown: [
              { id: 'testing', label: 'OIML Verification Bench', testId: 'accuracy' },
              { id: 'compliance', label: 'Compliance & Summary' }
            ]
          },
          { id: 'compliance', label: 'Compliance Summary', icon: CheckCircle },
          { id: 'completed', label: 'Completed Tests', icon: FileCheck2 },
        ];

      case 'approving_authority':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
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

          {/* Right-Aligned Controls: Language Selector & Sign In / Role Profile */}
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

            {/* Distinct Sign In / Role & Profile Button with Right-Arrow Login Icon */}
            <div className="relative">
              <button
                onClick={() => setIsRoleProfileOpen(!isRoleProfileOpen)}
                className="flex items-center gap-2 px-3 py-1 bg-white hover:bg-slate-100 text-[#003366] rounded font-bold text-xs shadow-xs border border-slate-200 transition-all cursor-pointer"
                title="Active Profile & Role Switcher"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></div>
                <span className="hidden lg:inline capitalize">{currentRole.replace('_', ' ')}</span>
                <span className="lg:hidden">Profile</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#003366]" />
              </button>

              {/* Role Switcher & Profile Dropdown */}
              {isRoleProfileOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-md border border-slate-300 bg-white text-slate-800 shadow-2xl z-50 p-2 text-xs">
                  <div className="px-2.5 py-2 border-b border-slate-200 bg-slate-50 rounded-t">
                    <p className="font-bold text-[#003366]">{currentUser?.name || 'Authorized Officer'}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser?.email || 'officer@doca.gov.in'}</p>
                    <p className="text-[10px] text-emerald-700 font-semibold mt-0.5 uppercase tracking-wide">
                      Role: {currentRole.replace('_', ' ')}
                    </p>
                  </div>

                  <div className="p-1.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                      Switch Role View
                    </p>
                    <div className="space-y-1">
                      {roles.map((r) => {
                        const Icon = r.icon;
                        const isActive = currentRole === r.id;
                        return (
                          <button
                            key={r.id}
                            onClick={() => {
                              switchRole(r.id);
                              setIsRoleProfileOpen(false);
                            }}
                            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-left transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#003366] text-white font-bold'
                                : 'hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-[#003366]'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs truncate">{r.label}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-1.5 px-1">
                    <button
                      onClick={() => {
                        setIsRoleProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition-colors cursor-pointer border border-rose-200"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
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
                      <ChevronDown className={`w-3.5 h-3.5 ${openDropdown === item.id ? 'rotate-180' : ''}`} />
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
          </div>
        )}

      </div>
    </nav>
  );
}
