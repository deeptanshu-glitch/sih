import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  BarChart3,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  Building2,
  Scale,
  UserCheck,
  Shield,
  Activity,
  Calendar,
} from 'lucide-react';

export default function AdminDashboard({
  applications,
  testingEngineers = ['R. Kumar', 'S. Verma', 'P. Mukherjee', 'A. Sengupta'],
  onAssignEngineer,
  auditLogs = [],
}) {
  const [activeTab, setActiveTab] = useState('roster'); // 'roster' | 'users' | 'analytics' | 'audit'

  // Metric Computations
  const totalApps = applications.length;
  const activeTests = applications.filter((a) => a.status === 'Under Testing' || a.status === 'Submitted').length;
  const certificatesIssued = applications.filter((a) => a.status === 'Approved').length;
  const retestsOrdered = applications.filter((a) => a.status === 'Rejected').length;

  return (
    <div className="flex-1 flex flex-col md:flex-row">
      {/* 1. Admin Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-300 flex flex-col shadow-sm">
        <div className="p-3.5 bg-[#F8F9FA] border-b border-slate-300">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#003366]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#003366]">
              Lab Administrator
            </span>
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 truncate font-medium">
            S. N. Pillai (Director - Lab Ops)
          </div>
        </div>

        <nav className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => setActiveTab('roster')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'roster'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Briefcase className="w-4 h-4 text-[#003366]" />
            <span>Task Allocation & Roster</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'users'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Users className="w-4 h-4 text-[#003366]" />
            <span>User Management</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'analytics'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#003366]" />
            <span>Lab Analytics & Workload</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-[2px] flex items-center gap-2 transition-colors ${
              activeTab === 'audit'
                ? 'bg-[#EBF3FB] border-l-4 border-l-[#003366] text-[#003366] font-bold border-t border-r border-b border-slate-300'
                : 'hover:bg-slate-100 text-slate-700 border-l-4 border-l-transparent'
            }`}
          >
            <Activity className="w-4 h-4 text-[#003366]" />
            <span>System Audit Logs</span>
          </button>
        </nav>

        {/* System Health */}
        <div className="mt-auto p-3 m-2 bg-[#F8F9FA] border border-slate-300 rounded-[2px] text-[11px] text-slate-600 space-y-1">
          <div className="font-bold text-[#003366]">National Lab Cluster</div>
          <div>Location: New Delhi Central Metrology Lab</div>
          <div className="text-[10px] text-green-700 font-bold">● System Operational</div>
        </div>
      </aside>

      {/* 2. Admin Main Content */}
      <main className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
        {/* Banner */}
        <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-slate-100 text-[#003366] text-xs font-bold mb-1 border border-slate-300">
                <Shield className="w-3.5 h-3.5" />
                <span>Central Laboratory Administration</span>
              </div>
              <h2 className="text-xl font-bold text-[#003366]">
                Metrology Task Allocation & Workforce Management
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Assign submitted weighing instruments to testing engineers, manage testing capacity, and review system audit trails.
              </p>
            </div>
          </div>

          {/* High-level Metric Cards (Total Applications, Active Tests, Certificates Issued) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
              <span className="text-xs text-slate-600 block font-semibold">Total Applications</span>
              <span className="text-2xl font-bold text-[#003366] mt-1 block">
                {totalApps}
              </span>
            </div>

            <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
              <span className="text-xs text-slate-600 block font-semibold">Active Tests in Progress</span>
              <span className="text-2xl font-bold text-[#C2410C] mt-1 block">
                {activeTests}
              </span>
            </div>

            <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
              <span className="text-xs text-slate-600 block font-semibold">Certificates Issued</span>
              <span className="text-2xl font-bold text-[#15803D] mt-1 block">
                {certificatesIssued}
              </span>
            </div>

            <div className="bg-white border border-slate-300 rounded-[2px] p-3.5 text-center shadow-xs">
              <span className="text-xs text-slate-600 block font-semibold">Retest Directives</span>
              <span className="text-2xl font-bold text-[#B91C1C] mt-1 block">
                {retestsOrdered}
              </span>
            </div>
          </div>
        </div>

        {/* Tab 1: Task Allocation & Assignment Roster */}
        {activeTab === 'roster' && (
          <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#003366]" />
                <span>Assignment Roster (Allocate Incoming Instruments)</span>
              </h3>
              <span className="text-xs text-slate-600 font-semibold">
                Select an engineer from the dropdown in each row to assign tasks
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th className="w-28">App ID</th>
                    <th>Instrument Model</th>
                    <th>Manufacturer</th>
                    <th className="text-center">Class</th>
                    <th>Submission Date</th>
                    <th className="text-center">Current Status</th>
                    <th className="w-56">Assigned Testing Engineer</th>
                    <th className="text-center w-24">Allocation</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="font-mono font-bold text-[#003366] text-xs">
                        {app.id}
                      </td>
                      <td>
                        <div className="font-bold text-slate-900">{app.modelName}</div>
                        <div className="text-[10px] text-slate-500">
                          Max: {app.maxCapacity}g • e: {app.verificationScaleInterval}g
                        </div>
                      </td>
                      <td className="text-xs text-slate-700">
                        {app.manufacturer || 'Essae-Teraoka Pvt Ltd'}
                      </td>
                      <td className="text-center">
                        <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-[2px] border border-slate-300 text-[10px]">
                          Class {app.accuracyClass}
                        </span>
                      </td>
                      <td className="text-xs text-slate-700">
                        {app.submissionDate}
                      </td>
                      <td className="text-center">
                        {app.status === 'Approved' ? (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-green-50 text-[#15803D] border border-green-300">
                            Approved
                          </span>
                        ) : app.status === 'Under Testing' ? (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-amber-50 text-[#C2410C] border border-amber-300">
                            Under Testing
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-[2px] text-[10px] font-bold bg-blue-50 text-[#003366] border border-blue-300">
                            {app.status}
                          </span>
                        )}
                      </td>
                      <td>
                        {/* Interactive Engineer Assignment Dropdown */}
                        <select
                          value={app.assignedEngineer || 'Unassigned'}
                          onChange={(e) => onAssignEngineer(app.id, e.target.value)}
                          className="w-full bg-[#F8F9FA] border border-slate-300 rounded-[2px] px-2 py-1 text-xs text-slate-900 font-semibold focus:outline-none focus:border-[#003366]"
                        >
                          <option value="Unassigned">-- Unassigned --</option>
                          {testingEngineers.map((eng) => (
                            <option key={eng} value={eng}>
                              {eng} (Senior Metrologist)
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="text-center">
                        {app.assignedEngineer && app.assignedEngineer !== 'Unassigned' ? (
                          <span className="text-[11px] font-bold text-[#15803D] flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Assigned</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-700 flex items-center justify-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: User Management */}
        {activeTab === 'users' && (
          <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <Users className="w-4 h-4 text-[#003366]" />
              <span>Registered Laboratory & Stakeholder Personnel</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Staff Name</th>
                    <th>Official Role</th>
                    <th>Department</th>
                    <th>NABL Accreditation ID</th>
                    <th className="text-center">Active Workload</th>
                    <th className="text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-900">R. Kumar</td>
                    <td>Testing Engineer</td>
                    <td>Legal Metrology Testing Lab (Physical)</td>
                    <td className="font-mono text-xs">LM-TECH-2024-09</td>
                    <td className="text-center font-bold text-[#003366]">2 Instruments</td>
                    <td className="text-center"><span className="text-green-700 font-bold">Active</span></td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-900">S. Verma</td>
                    <td>Testing Engineer</td>
                    <td>Environmental Chamber Testing Cell</td>
                    <td className="font-mono text-xs">LM-TECH-2024-14</td>
                    <td className="text-center font-bold text-[#003366]">1 Instrument</td>
                    <td className="text-center"><span className="text-green-700 font-bold">Active</span></td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-900">Dr. V. K. Sharma</td>
                    <td>Reviewer / Legal Metrology Officer</td>
                    <td>Pattern Approval Directorate (DoCA)</td>
                    <td className="font-mono text-xs">DOCA-OFF-2021-01</td>
                    <td className="text-center font-bold text-[#003366]">3 Pending Approvals</td>
                    <td className="text-center"><span className="text-green-700 font-bold">Active</span></td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-900">Rajesh Mehta</td>
                    <td>Applicant / Manufacturer Representative</td>
                    <td>Essae-Teraoka Pvt Ltd</td>
                    <td className="font-mono text-xs">IND/LM/2026/MFG-001</td>
                    <td className="text-center font-bold text-[#003366]">3 Applications</td>
                    <td className="text-center"><span className="text-green-700 font-bold">Active</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Lab Analytics */}
        {activeTab === 'analytics' && (
          <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <BarChart3 className="w-4 h-4 text-[#003366]" />
              <span>Laboratory Operational Analytics & Efficiency</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#F8F9FA] p-4 rounded-[2px] border border-slate-300 space-y-2">
                <span className="text-xs font-bold text-[#003366] block">Average Turnaround Time</span>
                <div className="text-2xl font-bold text-slate-900">4.2 Days</div>
                <p className="text-[11px] text-slate-600">From application lodgement to certificate release</p>
              </div>

              <div className="bg-[#F8F9FA] p-4 rounded-[2px] border border-slate-300 space-y-2">
                <span className="text-xs font-bold text-[#003366] block">First-Pass Compliance Rate</span>
                <div className="text-2xl font-bold text-[#15803D]">88.5%</div>
                <p className="text-[11px] text-slate-600">Instruments satisfying all 14 OIML tests without retest</p>
              </div>

              <div className="bg-[#F8F9FA] p-4 rounded-[2px] border border-slate-300 space-y-2">
                <span className="text-xs font-bold text-[#003366] block">Chamber Utilization</span>
                <div className="text-2xl font-bold text-[#003366]">76.0%</div>
                <p className="text-[11px] text-slate-600">Thermal and humidity environmental chambers active</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: System Audit Logs */}
        {activeTab === 'audit' && (
          <div className="bg-white border border-slate-300 rounded-[2px] p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#003366] flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <Activity className="w-4 h-4 text-[#003366]" />
              <span>System Event & Compliance Audit Trail</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="gov-table font-mono text-xs">
                <thead>
                  <tr>
                    <th>Timestamp (IST)</th>
                    <th>User / Actor</th>
                    <th>Role</th>
                    <th>Action Performed</th>
                    <th>Target Record</th>
                    <th className="text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td>{log.timestamp}</td>
                      <td className="font-bold text-slate-900">{log.user}</td>
                      <td>{log.role}</td>
                      <td>{log.action}</td>
                      <td className="text-[#003366]">{log.target}</td>
                      <td className="text-center">
                        <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] bg-green-50 text-green-700 border border-green-300">
                          SUCCESS
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
