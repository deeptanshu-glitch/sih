import React from 'react';
import { 
  X, 
  Scale, 
  Building2, 
  CheckCircle2, 
  FileText, 
  Calendar, 
  User, 
  ShieldCheck,
  Award
} from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function InstrumentDetailsModal({ isOpen, onClose, application, onOpenReport }) {
  if (!isOpen || !application) return null;

  const inst = application.instrument || application;
  const appId = application.applicationId || application.id || application._id;
  const resolution = inst.maxCapacity && inst.verificationScaleInterval
    ? (inst.maxCapacity / inst.verificationScaleInterval).toLocaleString()
    : '3,000';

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
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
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
        </div>

        {/* Modal Footer */}
        <div className="border-t border-[#D9E0EA] bg-[#F5F7FA] px-6 py-3 rounded-b-md flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-[#D9E0EA] bg-white text-xs font-semibold text-[#172033]"
          >
            Close Record
          </button>

          {onOpenReport && (
            <button
              onClick={() => {
                onClose();
                onOpenReport(application);
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0B3A82] text-xs font-bold text-white hover:bg-[#082A5E]"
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
