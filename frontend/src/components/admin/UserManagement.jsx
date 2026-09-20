import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  CheckCircle2,
  Building2,
  Mail,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function UserManagement() {
  const [usersList, setUsersList] = useState([
    {
      id: 'usr-applicant-01',
      name: 'Rajesh Sharma',
      email: 'rajesh.sharma@essae.example.com',
      role: 'applicant',
      roleLabel: 'Applicant / Manufacturer',
      organization: 'Essae-Teraoka Weighing Systems Pvt Ltd',
      status: 'ACTIVE',
      lastLogin: 'Today, 11:20 AM',
    },
    {
      id: 'usr-evaluator-01',
      name: 'Er. Sunita Verma',
      email: 's.verma@legalmetrology.gov.in',
      role: 'evaluator',
      roleLabel: 'Legal Metrology Officer',
      organization: 'National Metrology Laboratory',
      status: 'ACTIVE',
      lastLogin: 'Today, 09:45 AM',
    },
    {
      id: 'usr-reviewer-01',
      name: 'Dr. Anand Deshmukh',
      email: 'anand.deshmukh@nic.in',
      role: 'reviewer',
      roleLabel: 'Reviewer / Approving Authority',
      organization: 'Directorate of Legal Metrology, GoI',
      status: 'ACTIVE',
      lastLogin: 'Yesterday, 04:15 PM',
    },
    {
      id: 'usr-admin-01',
      name: 'Kavita Menon',
      email: 'admin.nawi@gov.in',
      role: 'admin',
      roleLabel: 'System Administrator',
      organization: 'Ministry of Consumer Affairs & Legal Metrology',
      status: 'ACTIVE',
      lastLogin: 'Just now',
    },
  ]);

  const [search, setSearch] = useState('');

  const handleRoleChange = (userId, newRole) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const roleLabels = {
            applicant: 'Applicant / Manufacturer',
            evaluator: 'Legal Metrology Officer',
            reviewer: 'Reviewer / Approving Authority',
            admin: 'System Administrator',
          };
          return { ...u, role: newRole, roleLabel: roleLabels[newRole] || newRole };
        }
        return u;
      })
    );
  };

  const filtered = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.roleLabel.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#0B3A82]" />
            User & Role Access Management (RBAC)
          </h3>
          <p className="text-[11px] text-[#667085]">
            Enforce role assignment and authentication permissions for all 4 distinct roles
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#667085]" />
          <input
            type="text"
            placeholder="Search users or roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-[#D9E0EA] bg-[#F5F7FA] pl-9 pr-3 py-1.5 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-md border border-[#D9E0EA] bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#172033]">
            <thead className="bg-[#082A5E] text-white text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3">User & Organization</th>
                <th className="px-4 py-3">Email Address</th>
                <th className="px-4 py-3">Assigned Role</th>
                <th className="px-4 py-3">Account Status</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Role Assignment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E0EA] font-normal">
              {filtered.map((user) => {
                return (
                  <tr key={user.id} className="hover:bg-[#F5F7FA] transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#172033]">{user.name}</div>
                      <div className="text-[11px] text-[#667085]">{user.organization}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#0B3A82]">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          user.role === 'applicant'
                            ? 'bg-[#EAFBF0] text-[#16803C] border-[#A3E9B9]'
                            : user.role === 'evaluator'
                            ? 'bg-[#EAF2FF] text-[#0B3A82] border-[#BED7FB]'
                            : user.role === 'reviewer'
                            ? 'bg-[#E8EAF6] text-[#1565C0] border-[#C5CAE9]'
                            : 'bg-[#FEF9E7] text-[#B7791F] border-[#F9E79F]'
                        }`}
                      >
                        {user.roleLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[#16803C] font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#667085] text-[11px]">
                      {user.lastLogin}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="rounded border border-[#D9E0EA] bg-[#F5F7FA] px-2 py-1 text-xs text-[#172033] focus:border-[#0B3A82] focus:bg-white focus:outline-hidden font-semibold"
                      >
                        <option value="applicant">Applicant / Manufacturer</option>
                        <option value="evaluator">Legal Metrology Officer</option>
                        <option value="reviewer">Reviewer / Approving Authority</option>
                        <option value="admin">System Administrator</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
