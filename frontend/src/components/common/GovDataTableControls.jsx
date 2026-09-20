import React from 'react';
import { Search } from 'lucide-react';

export default function GovDataTableControls({
  entriesPerPage = 10,
  onEntriesChange,
  searchTerm = '',
  onSearchChange,
  placeholder = 'Search records...',
  totalRecords = null
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-3 text-xs text-slate-700 select-none">
      {/* Top Left: Show [ 10 ˅ ] entries */}
      <div className="flex items-center gap-2">
        <span className="font-medium text-slate-600">Show</span>
        <select
          value={entriesPerPage}
          onChange={(e) => onEntriesChange && onEntriesChange(Number(e.target.value))}
          className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-semibold text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] cursor-pointer"
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
        <span className="font-medium text-slate-600">entries</span>
        {totalRecords !== null && (
          <span className="text-[11px] text-slate-500 ml-2 hidden md:inline">
            (Filtered from {totalRecords} total entries)
          </span>
        )}
      </div>

      {/* Top Right: Search: [ input box ] */}
      <div className="flex items-center gap-2">
        <span className="font-semibold text-slate-700">Search:</span>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="bg-white border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-800 shadow-xs focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366] w-48 sm:w-64"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange && onSearchChange('')}
              className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
