import React from 'react';
import { 
  Activity, 
  Server, 
  Database, 
  Cpu, 
  ShieldCheck, 
  CheckCircle2, 
  Clock,
  HardDrive
} from 'lucide-react';

export default function SystemMonitoring() {
  const services = [
    { name: 'OIML R-76 MPE Engine', status: 'OPERATIONAL', latency: '4ms', uptime: '99.98%' },
    { name: 'Classification Service (Max/e)', status: 'OPERATIONAL', latency: '2ms', uptime: '99.99%' },
    { name: 'Test Applicability Engine', status: 'OPERATIONAL', latency: '3ms', uptime: '100%' },
    { name: 'Certificate & Report Generator', status: 'OPERATIONAL', latency: '28ms', uptime: '99.95%' },
    { name: 'MongoDB Data Architecture', status: 'CONNECTED', latency: '6ms', uptime: '99.99%' },
    { name: 'GIGW 3.0 Compliance Guard', status: 'ACTIVE', latency: '1ms', uptime: '100%' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#D9E0EA] bg-white p-3 shadow-xs">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#0B3A82]" />
            National Metrology Infrastructure & Microservice Health
          </h3>
          <p className="text-[11px] text-[#667085]">
            Real-time telemetry and deterministic calculation engine status
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#16803C] bg-[#EAFBF0] px-2.5 py-1 rounded border border-[#A3E9B9] font-bold">
          <span className="w-2 h-2 rounded-full bg-[#16803C] animate-pulse"></span>
          <span>All Legal Metrology Services Operational</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {services.map((s, idx) => (
          <div key={idx} className="p-3.5 rounded-md border border-[#D9E0EA] bg-white shadow-xs">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded bg-[#EAF2FF] text-[#0B3A82] border border-[#BED7FB]">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#172033]">{s.name}</h4>
                  <span className="text-[10px] text-[#667085] font-mono">Latency: {s.latency}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#16803C] bg-[#EAFBF0] px-2 py-0.5 rounded border border-[#A3E9B9]">
                <CheckCircle2 className="w-3 h-3" />
                <span>{s.status}</span>
              </span>
            </div>
            <div className="mt-2.5 flex justify-between text-[11px] text-[#667085] border-t border-[#D9E0EA] pt-2 font-mono">
              <span>Uptime SLA:</span>
              <span className="text-[#172033] font-bold">{s.uptime}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
