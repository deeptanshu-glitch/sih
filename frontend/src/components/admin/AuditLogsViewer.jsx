import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  ShieldCheck, 
  User, 
  Clock, 
  FileText,
  RefreshCw,
  Activity
} from 'lucide-react';
import { fetchAuditLogs } from '../../services/api';

export default function AuditLogsViewer() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await fetchAuditLogs({
        search,
        action: actionFilter,
        page,
        limit: 15,
      });
      if (res && res.data) {
        setLogs(res.data);
        setTotalPages(res.meta?.totalPages || 1);
        setTotalCount(res.meta?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [search, actionFilter, page]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#003366] flex items-center gap-2">
            <History className="w-5 h-5 text-[#003366]" />
            National Metrological Audit Trail & Activity Records
          </h2>
          <p className="text-xs text-slate-500">
            Tamper-evident statutory audit trail logged directly in MongoDB ({totalCount} Total Events)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadLogs}
            className="p-2 rounded-md border border-slate-300 bg-slate-50 hover:bg-white text-slate-700 transition-all cursor-pointer"
            title="Refresh Audit Logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Controls (Show entries + Search) & Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
          {/* Top Left: Show [ 10 ˅ ] entries */}
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Show</span>
            <select
              value={15}
              onChange={() => {}}
              className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
            >
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium text-slate-600">entries</span>
            <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
              (Total {totalCount} audit events)
            </span>
          </div>

          {/* Top Right: Search: [ input box ] */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Search:</span>
            <div className="relative">
              <input
                type="text"
                placeholder="Search action, email, ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] w-48 sm:w-64"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Action Filter */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Filter Action:</span>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-[#003366] text-xs bg-slate-50 font-medium"
            >
              <option value="all">All Actions</option>
              <option value="LOGIN">LOGIN</option>
              <option value="APPLICATION_SUBMITTED">APPLICATION_SUBMITTED</option>
              <option value="EVALUATION_ASSIGNED">EVALUATION_ASSIGNED</option>
              <option value="TEST_SUBMITTED">TEST_SUBMITTED</option>
              <option value="EVALUATION_COMPLETED">EVALUATION_COMPLETED</option>
              <option value="APPLICATION_APPROVED">APPLICATION_APPROVED</option>
              <option value="APPLICATION_REJECTED">APPLICATION_REJECTED</option>
              <option value="CORRECTION_REQUESTED">CORRECTION_REQUESTED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 border-collapse">
            <thead className="bg-[#003366] text-white uppercase text-[11px] tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Timestamp (IST)</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>User &amp; Role</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Action</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>Target Entity</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244] whitespace-nowrap">
                  <div className="flex items-center justify-between gap-1">
                    <span>IP Address</span>
                    <span className="text-blue-200 text-xs font-mono">↕</span>
                  </div>
                </th>
                <th className="px-4 py-3 border border-[#002244]">Details / Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-600 font-sans text-xs">
                    <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-blue-50 text-[#003366] mb-2 animate-spin">
                      <History className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-xs text-slate-800">Loading statutory audit trail from MongoDB...</p>
                    <p className="text-[11px] text-slate-400">Querying security and verification logs</p>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-600 font-sans text-xs">
                    <p className="font-bold text-slate-800 text-sm">No records found in the database</p>
                    <p className="text-xs text-slate-400 mt-1">No statutory audit log events match the selected criteria.</p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id || log._id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">
                      {new Date(log.createdAt || log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 font-sans">
                      <div className="font-bold text-slate-900">{log.userEmail || log.userId}</div>
                      <span className="text-[10px] text-slate-400 font-mono uppercase">{log.userRole}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-sans">
                      <span className="font-semibold text-[#003366]">{log.entity}</span>
                      {log.entityId && <span className="text-slate-400 text-[10px] block font-mono">{log.entityId}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-600 max-w-xs truncate">
                      {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs">
            <span className="text-slate-500">
              Page {page} of {totalPages} ({totalCount} Audit Records)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
