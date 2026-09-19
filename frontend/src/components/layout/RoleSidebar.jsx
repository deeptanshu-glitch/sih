import React from 'react';
import { 
  LayoutDashboard, 
  FolderKanban, 
  PlusCircle, 
  Send, 
  AlertTriangle, 
  FileText, 
  User, 
  LogOut,
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
  XCircle,
  History,
  Users,
  Sliders,
  Activity,
  ShieldCheck,
  Building2,
  FlaskConical,
  Stamp,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RoleSidebar({ activeTab, onSelectTab, counts = {} }) {
  const { currentRole, currentUser, switchRole } = useAuth();

  // 1. APPLICANT SIDEBAR SPECIFICATION
  const applicantNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my_applications', label: 'My Applications', icon: FolderKanban, count: counts.totalApplications || 0 },
    { id: 'create_application', label: 'Create Application', icon: PlusCircle, isAction: true },
    { id: 'submitted_applications', label: 'Submitted Applications', icon: Send, count: counts.submitted || 0 },
    { id: 'corrections', label: 'Corrections', icon: AlertTriangle, count: counts.corrections || 0, badgeColor: 'bg-[#FDEDEC] text-[#B3261E] border-[#FADBD8]' },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // 2. EVALUATOR SIDEBAR SPECIFICATION
  const evaluatorNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'assigned_applications', label: 'Assigned Applications', icon: ClipboardList, count: counts.assigned || 0 },
    { id: 'pending_evaluations', label: 'Pending Evaluations', icon: Clock, count: counts.pending || 0 },
    { id: 'in_progress', label: 'In Progress', icon: PlayCircle, count: counts.inProgress || 0 },
    { id: 'completed_evaluations', label: 'Completed Evaluations', icon: CheckCircle2, count: counts.completed || 0 },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // 3. REVIEWER SIDEBAR SPECIFICATION
  const reviewerNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pending_review', label: 'Pending Review', icon: Clock, count: counts.pendingReview || 0, badgeColor: 'bg-[#EAF2FF] text-[#0B3A82] border-[#BED7FB]' },
    { id: 'under_review', label: 'Under Review', icon: ClipboardList, count: counts.underReview || 0 },
    { id: 'approved', label: 'Approved', icon: CheckCircle2, count: counts.approved || 0 },
    { id: 'rejected', label: 'Rejected', icon: XCircle, count: counts.rejected || 0, badgeColor: 'bg-[#FDEDEC] text-[#B3261E] border-[#FADBD8]' },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'audit_history', label: 'Audit History', icon: History },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // 4. ADMINISTRATOR SIDEBAR SPECIFICATION
  const adminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FolderKanban, count: counts.totalApplications || 0 },
    { id: 'users', label: 'Users', icon: Users, count: counts.totalUsers || 4 },
    { id: 'evaluations', label: 'Evaluations', icon: FlaskConical },
    { id: 'rule_configuration', label: 'Rule Configuration', icon: Sliders },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'audit_logs', label: 'Audit Logs', icon: History },
    { id: 'system_monitoring', label: 'System Monitoring', icon: Activity },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const getNavItems = () => {
    switch (currentRole) {
      case 'applicant':
        return applicantNav;
      case 'evaluator':
        return evaluatorNav;
      case 'reviewer':
        return reviewerNav;
      case 'admin':
        return adminNav;
      default:
        return applicantNav;
    }
  };

  const navItems = getNavItems();

  const getRoleHeader = () => {
    switch (currentRole) {
      case 'applicant':
        return {
          title: 'Applicant Desk',
          subtitle: 'Manufacturer / Vendor',
          icon: Building2,
          color: 'text-[#0B3A82]',
        };
      case 'evaluator':
        return {
          title: 'Evaluator Desk',
          subtitle: 'Legal Metrology Officer',
          icon: FlaskConical,
          color: 'text-[#0B3A82]',
        };
      case 'reviewer':
        return {
          title: 'Reviewer Desk',
          subtitle: 'Approving Authority',
          icon: Stamp,
          color: 'text-[#0B3A82]',
        };
      case 'admin':
        return {
          title: 'Admin Console',
          subtitle: 'System Administrator',
          icon: ShieldAlert,
          color: 'text-[#0B3A82]',
        };
      default:
        return {
          title: 'Portal Desk',
          subtitle: '',
          icon: ShieldCheck,
          color: 'text-[#0B3A82]',
        };
    }
  };

  const roleInfo = getRoleHeader();
  const RoleIcon = roleInfo.icon;

  return (
    <aside className="w-64 border-r border-[#D9E0EA] bg-white flex flex-col justify-between shrink-0 select-none shadow-xs">
      <div>
        {/* Role Header Banner */}
        <div className="p-4 border-b border-[#D9E0EA] bg-[#F5F7FA] flex items-center gap-3">
          <div className="p-2 rounded-md bg-white border border-[#D9E0EA] shadow-xs">
            <RoleIcon className={`w-5 h-5 ${roleInfo.color}`} />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82]">
              {roleInfo.title}
            </h2>
            <p className="text-[11px] text-[#667085] truncate max-w-[140px]">
              {roleInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Dynamic Navigation Menu Items */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#0B3A82] text-white font-semibold shadow-xs'
                    : item.isAction
                    ? 'bg-[#EAF2FF] hover:bg-[#D5E5FF] text-[#0B3A82] font-semibold border border-[#BED7FB]'
                    : 'text-[#172033] hover:bg-[#F5F7FA] hover:text-[#0B3A82]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.isAction ? 'text-[#0B3A82]' : 'text-[#667085]'}`} />
                  <span>{item.label}</span>
                </div>

                {item.count !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                      isActive
                        ? 'bg-white/20 text-white border-white/20'
                        : item.badgeColor || 'bg-[#F5F7FA] text-[#667085] border-[#D9E0EA]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Area: User summary & Logout */}
      <div className="p-3 border-t border-[#D9E0EA] bg-[#F5F7FA]">
        <button
          onClick={() => {
            if (window.confirm('Log out from current session?')) {
              switchRole('applicant');
              onSelectTab('dashboard');
            }
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold text-[#B3261E] hover:bg-[#FDEDEC] border border-[#FADBD8] transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
