import React, { useState, useEffect } from 'react';
import { 
  X, 
  Scale, 
  Building2, 
  CheckCircle2, 
  FileText, 
  Calendar, 
  User, 
  ShieldCheck,
  Award,
  History,
  Clock,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { fetchEvaluationAuditLogs } from '../../services/api';

export default function InstrumentDetailsModal({ isOpen, onClose, application, onOpenReport }) {
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' | 'audit'
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingAudit, setLoadingAudit] = useState(false);

  const inst = application?.instrument || application || {};
  const appId = application?.applicationId || application?.id || application?._id;
  const resolution = inst.maxCapacity && inst.verificationScaleInterval
    ? (inst.maxCapacity / inst.verificationScaleInterval).toLocaleString()
    : '3,000';

  useEffect(() => {
    if (isOpen && application && activeTab === 'audit') {
      loadAuditLogs();
    }
  }, [isOpen, application, activeTab]);

  const loadAuditLogs = async () => {
    if (!appId) return;
    setLoadingAudit(true);
    try {
      const logs = await fetchEvaluationAuditLogs(appId);
      if (logs && logs.length > 0) {
        setAuditLogs(logs);
      } else if (application.auditTrail && application.auditTrail.length > 0) {
        setAuditLogs(application.auditTrail);
      } else {
        setAuditLogs([]);
      }
    } catch (err) {
      if (application?.auditTrail) {
        setAuditLogs(application.auditTrail);
      }
    } finally {
      setLoadingAudit(false);
    }
  };

  if (!isOpen || !application) return null;

  const getActionBadge = (action) => {
    const act = (action || '').toLowerCase();
    if (act.includes('approv')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">APPROVED</span>;
    }
    if (act.includes('reject')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800 border border-red-300">REJECTED</span>;
    }
    if (act.includes('submit') || act.includes('creat')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-[#0B3A82] border border-blue-300">SUBMITTED</span>;
    }
    if (act.includes('test') || act.includes('complet')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300">TEST COMPLETED</span>;
    }
    if (act.includes('assign') || act.includes('claim')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">ASSIGNED</span>;
    }
    if (act.includes('correct') || act.includes('query')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-300">CORRECTION</span>;
    }
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">{action?.toUpperCase() || 'EVENT'}</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-md border border-[#D9E0EA] bg-white shadow-2xl">
        {/* Government Header */}
        <div className="bg-[#0B3A82] text-white px-6 py-4 rounded-t-md flex items-center justify-between border-b border-[#082A5E]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-white/10 text-white border border-white/20">
              <Scale className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-blue-200">{appId}</span>
                <StatusBadge status={application.status} size="sm" />
              </div>
              <h3 className="text-base font-bold tracking-tight mt-0.5">
                {inst.modelName || 'Electronic Non-Automatic Weighing Instrument'}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1.5 text-blue-200 hover:bg-white/10 hover:text-white transition-all"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#D9E0EA] bg-[#F5F7FA] px-6 pt-2">
          <button
            onClick={() => setActiveTab('specs')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'specs'
                ? 'border-[#0B3A82] text-[#0B3A82] bg-white rounded-t'
                : 'border-transparent text-[#667085] hover:text-[#172033]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Technical Specifications
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'audit'
                ? 'border-[#0B3A82] text-[#0B3A82] bg-white rounded-t'
                : 'border-transparent text-[#667085] hover:text-[#172033]'
            }`}
          >
            <History className="w-4 h-4" />
            Audit History & Lifecycle
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-blue-100 text-[#0B3A82]">
              {auditLogs.length > 0 ? auditLogs.length : 'Live'}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {activeTab === 'specs' ? (
            <>
              {/* SECTION 1: Application Information */}
              <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0B3A82]" />
                  1. Statutory Application Information
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[#667085] block text-[11px]">Application ID</span>
                    <span className="font-mono font-bold text-[#172033]">{appId}</span>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px]">Filing Date</span>
                    <span className="text-[#172033] font-semibold">
                      {new Date(application.createdAt || Date.now()).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px]">Evaluation Scope</span>
                    <span className="text-[#0B3A82] font-semibold uppercase">{application.evaluationType || 'Pattern Approval'}</span>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px]">Assigned Officer</span>
                    <span className="text-[#172033] font-semibold">{application.assignedOfficer || 'Er. Sunita Verma'}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Manufacturer Information */}
              <div className="rounded border border-[#D9E0EA] bg-[#F5F7FA] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#0B3A82]" />
                  2. Manufacturer & License Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[#667085] block text-[11px]">Manufacturer Entity</span>
                    <span className="font-bold text-[#172033]">{application.manufacturerName || inst.manufacturerId?.name || 'Essae-Teraoka Pvt Ltd'}</span>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px]">LMD License Number</span>
                    <span className="font-mono font-bold text-[#0B3A82]">{application.licenseNumber || 'IND/LM/2026/MFG-001'}</span>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px]">Applicant Email</span>
                    <span className="text-[#172033]">{application.applicantEmail || 'rajesh.sharma@essae.example.com'}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Technical Specifications & Metrology */}
              <div className="rounded border border-[#D9E0EA] bg-white p-4 shadow-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] mb-3 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#0B3A82]" />
                  3. OIML R-76 Technical & Metrological Specifications
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Accuracy Class</span>
                    <span className="font-bold text-sm text-[#0B3A82]">Class {inst.accuracyClass || 'III'}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Max Capacity (Max)</span>
                    <span className="font-mono font-bold text-sm text-[#172033]">
                      {inst.maxCapacity ? (inst.maxCapacity >= 1000 ? `${inst.maxCapacity / 1000} kg` : `${inst.maxCapacity} g`) : '15 kg'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Min Capacity (Min)</span>
                    <span className="font-mono font-bold text-sm text-[#172033]">{inst.minCapacity || '100'} g</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Verification Scale (e)</span>
                    <span className="font-mono font-bold text-sm text-[#0B3A82]">{inst.verificationScaleInterval || '5'} g</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Actual Scale Interval (d)</span>
                    <span className="font-mono font-bold text-sm text-[#172033]">{inst.scaleInterval || '5'} g</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Resolution (n = Max/e)</span>
                    <span className="font-mono font-bold text-sm text-[#0B3A82]">{resolution} div</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Indication Type</span>
                    <span className="text-xs font-semibold text-[#172033]">{inst.indicationType || 'Digital LED Display'}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Power Supply</span>
                    <span className="text-xs text-[#172033]">{inst.powerSource || '230V AC Mains / Battery'}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#F5F7FA] border border-[#D9E0EA]">
                    <span className="text-[#667085] block text-[10px] font-bold uppercase">Temperature Range</span>
                    <span className="font-mono text-xs text-[#172033]">-10°C to +40°C</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* AUDIT HISTORY & TIMELINE TAB */
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-[#F5F7FA] p-3 rounded border border-[#D9E0EA]">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0B3A82]" />
                    Immutable Audit & Lifecycle History
                  </h4>
                  <p className="text-[11px] text-[#667085] mt-0.5">
                    Statutory tracking of state changes, inspector verifications, and approval determinations under Indian Legal Metrology Rules.
                  </p>
                </div>
                <button
                  onClick={loadAuditLogs}
                  disabled={loadingAudit}
                  className="flex items-center gap-1 text-xs font-semibold text-[#0B3A82] hover:text-[#082A5E] bg-white px-2.5 py-1 rounded border border-[#D9E0EA] transition-all"
                  title="Refresh Timeline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {loadingAudit ? (
                <div className="p-8 text-center text-xs text-[#667085]">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#0B3A82] mb-2" />
                  Loading immutable audit records...
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="p-8 text-center rounded border border-[#D9E0EA] bg-[#F5F7FA]">
                  <AlertCircle className="w-8 h-8 mx-auto text-[#667085] mb-2" />
                  <p className="text-xs font-bold text-[#172033]">No Audit Records Available</p>
                  <p className="text-[11px] text-[#667085] mt-1">This application has not recorded status transitions yet.</p>
                </div>
              ) : (
                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D9E0EA]">
                  {auditLogs.map((log, index) => {
                    const dateStr = log.timestamp || log.performedAt || log.createdAt;
                    const formattedDate = dateStr
                      ? new Date(dateStr).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })
                      : 'N/A';

                    const actorName = log.userName || log.performedBy?.name || log.userId?.name || 'System User';
                    const actorRole = log.userRole || log.performedBy?.role || log.userId?.role || 'Authority';
                    const actionName = log.actionType || log.action || 'State Change';

                    return (
                      <div key={log._id || index} className="relative group">
                        {/* Timeline Bullet */}
                        <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-white border-2 border-[#0B3A82] flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#0B3A82]" />
                        </div>

                        {/* Audit Card */}
                        <div className="bg-white rounded border border-[#D9E0EA] p-3 shadow-xs hover:border-[#0B3A82] transition-all">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F4F8] pb-2 mb-2">
                            <div className="flex items-center gap-2">
                              {getActionBadge(actionName)}
                              <span className="text-xs font-bold text-[#172033]">
                                {actionName.replace(/_/g, ' ').toUpperCase()}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#667085]">
                              <Clock className="w-3.5 h-3.5 text-[#667085]" />
                              <span>{formattedDate}</span>
                            </div>
                          </div>

                          {/* Actor Info */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-2">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-[#0B3A82]" />
                              <span className="text-[#667085]">Actor:</span>
                              <span className="font-semibold text-[#172033]">{actorName}</span>
                              <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-medium">
                                {actorRole.toUpperCase()}
                              </span>
                            </div>

                            {/* Status Shift */}
                            {(log.previousStatus || log.newStatus) && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[#667085]">Transition:</span>
                                <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                  {log.previousStatus || 'N/A'}
                                </span>
                                <ArrowRight className="w-3 h-3 text-[#667085]" />
                                <span className="font-mono text-[11px] text-[#0B3A82] bg-blue-50 px-1.5 py-0.5 rounded font-bold">
                                  {log.newStatus || 'CURRENT'}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Remarks / Justification */}
                          {(log.remarks || log.details) && (
                            <div className="mt-2 text-xs bg-[#F5F7FA] p-2 rounded border border-[#E4E7EC] text-[#344054]">
                              <span className="font-bold text-[11px] text-[#0B3A82] block mb-0.5">Remarks / Audit Note:</span>
                              <p className="italic text-[11px]">
                                {log.remarks || (typeof log.details === 'string' ? log.details : JSON.stringify(log.details))}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="border-t border-[#D9E0EA] bg-[#F5F7FA] px-6 py-3 rounded-b-md flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-[#D9E0EA] bg-white text-xs font-semibold text-[#172033] hover:bg-slate-50 transition-all"
          >
            Close Record
          </button>

          {onOpenReport && (
            <button
              onClick={() => {
                onClose();
                onOpenReport(application);
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E] shadow-xs transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Official Certificate & Report</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

