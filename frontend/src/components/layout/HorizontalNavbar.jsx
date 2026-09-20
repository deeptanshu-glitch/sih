import React from 'react';
import {
  LayoutDashboard,
  Users,
  Scale,
  FileSpreadsheet,
  FlaskConical,
  BookOpen,
  History,
  FileCheck2,
  PlusCircle,
  Clock,
  AlertTriangle,
  Award,
  CheckCircle,
  XCircle,
  Layers,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function HorizontalNavbar({ activeTab, setActiveTab, isMobileNavOpen, setIsMobileNavOpen, onOpenReport }) {
  const { currentRole } = useAuth();

  const getNavItems = (role) => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Directory & Access', icon: Users },
          { id: 'instruments', label: 'Instrument Registry', icon: Scale },
          { id: 'applications', label: 'Applications & Repository', icon: FileSpreadsheet },
          { id: 'evaluations', label: 'Evaluation Sessions', icon: FlaskConical },
          { id: 'rules', label: 'OIML Rule Engine Studio', icon: BookOpen },
          { id: 'audit', label: 'Audit Trail & Logs', icon: History },
          { id: 'reports', label: 'Reports & Certificates', icon: FileCheck2 },
        ];

      case 'manufacturer':
        return [
          { id: 'dashboard', label: 'Manufacturer Overview', icon: LayoutDashboard },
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
          { id: 'testing', label: 'OIML Verification Bench', icon: FlaskConical },
          { id: 'compliance', label: 'Compliance & Completion', icon: CheckCircle },
          { id: 'completed', label: 'Completed Inspections', icon: FileCheck2 },
        ];

      case 'approving_authority':
        return [
          { id: 'dashboard', label: 'Authority Dashboard', icon: LayoutDashboard },
          { id: 'pending_review', label: 'Pending Review Queue', icon: Clock },
          { id: 'approved', label: 'Approved Models', icon: Award },
          { id: 'rejected', label: 'Rejected Applications', icon: XCircle },
          { id: 'certificates', label: 'Official Certificates', icon: FileText },
        ];

      default:
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        ];
    }
  };

  const navItems = getNavItems(currentRole);

  return (
    <nav className="bg-[#002244] text-white border-b border-blue-950 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desktop Horizontal Navbar */}
        <div className="hidden md:flex items-center space-x-1 overflow-x-auto no-scrollbar py-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-3 text-xs font-bold tracking-tight whitespace-nowrap transition-all border-b-4 cursor-pointer ${
                  isActive
                    ? 'border-[#FF9933] bg-[#003366] text-amber-300 shadow-inner'
                    : 'border-transparent text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-blue-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Navigation Dropdown / Drawer */}
        {isMobileNavOpen && (
          <div className="md:hidden py-2 space-y-1 border-t border-blue-900 animate-in fade-in duration-150">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded text-left transition-all ${
                    isActive
                      ? 'bg-[#003366] text-amber-300 border-l-4 border-l-[#FF9933] font-bold'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-blue-300'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
