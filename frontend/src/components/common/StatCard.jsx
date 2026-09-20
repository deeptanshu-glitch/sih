import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'blue',
  onClick,
  active = false,
}) {
  const variantStyles = {
    blue: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#0B3A82] border-t-4 border-t-[#0B3A82]',
    red: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#B3261E] border-t-4 border-t-[#B3261E]',
    amber: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#B7791F] border-t-4 border-t-[#B7791F]',
    green: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#16803C] border-t-4 border-t-[#16803C]',
    slate: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#667085] border-t-4 border-t-[#667085]',
    purple: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#1565C0] border-t-4 border-t-[#1565C0]',
    orange: 'bg-white border-[#D9E0EA] text-[#172033] hover:border-[#D32F2F] border-t-4 border-t-[#D32F2F]',
  };

  const iconColors = {
    blue: 'bg-[#EAF2FF] text-[#0B3A82] border-[#BED7FB]',
    red: 'bg-[#FDEDEC] text-[#B3261E] border-[#FADBD8]',
    amber: 'bg-[#FEF9E7] text-[#B7791F] border-[#F9E79F]',
    green: 'bg-[#EAFBF0] text-[#16803C] border-[#A3E9B9]',
    slate: 'bg-[#F5F7FA] text-[#667085] border-[#D9E0EA]',
    purple: 'bg-[#E8EAF6] text-[#1565C0] border-[#C5CAE9]',
    orange: 'bg-[#FFF3E0] text-[#D32F2F] border-[#FFCC80]',
  };

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-md border p-4 transition-all duration-150 shadow-xs ${
        variantStyles[variant] || variantStyles.blue
      } ${onClick ? 'cursor-pointer hover:shadow-md' : ''} ${
        active ? 'ring-2 ring-[#0B3A82]' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">
            {title}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#172033] font-mono">
            {value}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-[#667085]">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded border ${iconColors[variant] || iconColors.blue}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );
}
