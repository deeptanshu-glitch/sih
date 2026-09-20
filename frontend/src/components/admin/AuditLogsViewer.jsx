import React, { useState } from 'react';
import { 
  History, 
  Search, 
  ShieldCheck, 
  User, 
  Clock, 
  FileText
} from 'lucide-react';

export default function AuditLogsViewer({ auditLogs = [] }) {
  const [search, setSearch] = useState('');

  const defaultLogs = [
    {
      id: 'log-001',
      timestamp: '2026-09-20 00:30:15',
      user: 'Dr. Anand Deshmukh',
      role: 'Reviewer / Approving Authority',
      action: 'APPROVE_APPLICATION',
      entity: 'inst-001 (Essae DS-215)',
      ipAddress: '10.14.22.8',
      status: 'SUCCESS',
      details: 'Issued Model Approval Certificate under OIML R-76-1:2006 Clause 3.5.',
    },
    {
      id: 'log-002',
      timestamp: '2026-09-20 00:15:42',
      user: 'Er. Sunita Verma',
      role: 'Legal Metrology Officer',
      action: 'COMPLETE_EVALUATION',
      entity: 'inst-001 (Essae DS-215)',
      ipAddress: '10.14.22.14',
      status: 'SUCCESS',
      details: 'Submitted 14 OIML test forms with PASS determination to Review Queue.',
    },
    {
      id: 'log-003',
      timestamp: '2026-09-19 23:45:10',
      user: 'Rajesh Sharma',
      role: 'Applicant / Manufacturer',
      action: 'SUBMIT_APPLICATION',
      entity: 'inst-001 (Essae DS-215)',
      ipAddress: '49.36.12.98',
      status: 'SUCCESS',
      details: 'Submitted model approval application for Class III Counter Scale.',
    },
    {
      id: 'log-004',
      timestamp: '2026-09-19 22:10:05',
      user: 'Kavita Menon',
      role: 'System Administrator',
      action: 'UPDATE_RULE_CONFIG',
      entity: 'MPE_CLASS_III',
      ipAddress: '10.14.22.1',
      status: 'SUCCESS',
      details: 'Updated OIML R-76 clause reference and tolerance description in DB.',
    },
  ];

  const logs = auditLogs.length > 0 ? auditLogs : defaultLogs;

  const filtered = logs.filter(
    (l) =>
      l.user.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.entity.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <History className="w-4 h-4 text-[#0B3A82]" />
            Statutory Metrological Audit Trail & Activity Logs
          </h3>
          <p className="text-[11px] text-[#667085]">
            Immutable, tamper-evident transaction logs across all 4 system roles
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
          <input
            type="text"
            placeholder="Search audit trail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
          />
        </div>
      </div>

      <div className="rounded-md border border-[#D9E0EA] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#172033]">
            <thead className="bg-[#082A5E] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User & Role</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target Entity</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Transaction Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E0EA] font-normal">
              {filtered.map((log, idx) => (
                <tr key={log.id || idx} className="hover:bg-[#F5F7FA] transition-colors">
                  <td className="px-4 py-3 font-mono text-[11px] text-[#667085]">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#172033]">{log.user}</div>
                    <div className="text-[10px] text-[#667085]">{log.role}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px] font-bold text-[#0B3A82] bg-[#EAF2FF] px-2 py-0.5 rounded border border-[#BED7FB]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#172033]">
                    {log.entity}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#667085] text-[11px]">
                    {log.ipAddress}
                  </td>
                  <td className="px-4 py-3 text-[#172033] text-[11px]">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
