import React from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  FileText, 
  RotateCw,
  Send,
  Eye,
  ShieldCheck
} from 'lucide-react';

export default function StatusBadge({ status, size = 'md' }) {
  const normStatus = (status || 'DRAFT').toUpperCase();

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-semibold',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  const getStatusConfig = () => {
    switch (normStatus) {
      case 'DRAFT':
        return {
          label: 'DRAFT',
          icon: <FileText className="w-3.5 h-3.5" />,
          style: 'bg-[#F5F7FA] text-[#667085] border-[#D9E0EA]',
        };
      case 'SUBMITTED':
        return {
          label: 'SUBMITTED',
          icon: <Send className="w-3.5 h-3.5 text-[#0B3A82]" />,
          style: 'bg-[#EAF2FF] text-[#0B3A82] border-[#BED7FB]',
        };
      case 'UNDER_EVALUATION':
      case 'IN_PROGRESS':
        return {
          label: 'UNDER EVALUATION',
          icon: <RotateCw className="w-3.5 h-3.5 text-[#B7791F] animate-spin" />,
          style: 'bg-[#FEF9E7] text-[#B7791F] border-[#F9E79F]',
        };
      case 'UNDER_REVIEW':
        return {
          label: 'UNDER REVIEW',
          icon: <Eye className="w-3.5 h-3.5 text-[#0B3A82]" />,
          style: 'bg-[#E8EAF6] text-[#283593] border-[#C5CAE9]',
        };
      case 'APPROVED':
      case 'PASS':
        return {
          label: 'APPROVED / PASS',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#16803C]" />,
          style: 'bg-[#EAFBF0] text-[#16803C] border-[#A3E9B9]',
        };
      case 'REJECTED':
      case 'FAIL':
        return {
          label: 'REJECTED / FAIL',
          icon: <XCircle className="w-3.5 h-3.5 text-[#B3261E]" />,
          style: 'bg-[#FDEDEC] text-[#B3261E] border-[#FADBD8]',
        };
      case 'CORRECTION_REQUIRED':
        return {
          label: 'CORRECTION REQUIRED',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-[#D32F2F]" />,
          style: 'bg-[#FFF3E0] text-[#D32F2F] border-[#FFCC80]',
        };
      case 'MISSING':
      case 'INCOMPLETE':
        return {
          label: 'MISSING',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-[#B7791F]" />,
          style: 'bg-[#FEF9E7] text-[#B7791F] border-[#F9E79F]',
        };
      default:
        return {
          label: normStatus,
          icon: <Clock className="w-3.5 h-3.5" />,
          style: 'bg-[#F5F7FA] text-[#667085] border-[#D9E0EA]',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span
      className={`inline-flex items-center rounded-sm border uppercase font-mono tracking-wide ${
        sizeClasses[size] || sizeClasses.md
      } ${config.style}`}
    >
      {config.icon}
      <span>{config.label}</span>
    </span>
  );
}
