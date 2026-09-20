import React from 'react';

export default function TricolorBar() {
  return (
    <div className="w-full h-1.5 flex shadow-xs">
      <div className="w-1/3 bg-[#FF9933]" />
      <div className="w-1/3 bg-[#FFFFFF]" />
      <div className="w-1/3 bg-[#138808]" />
    </div>
  );
}
