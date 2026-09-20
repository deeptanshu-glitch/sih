import React from 'react';
import { Home, PhoneCall, Info, HelpCircle, Map } from 'lucide-react';

export default function GovUtilityBar({ onNavigateHome }) {
  return (
    <div className="bg-[#1A1A1A] text-white px-4 sm:px-8 py-1.5 text-xs select-none border-b border-black">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
        {/* Left Side: National & Department Identity */}
        <div className="flex items-center gap-2 text-[11px] sm:text-xs">
          <span className="font-bold tracking-wide text-white">भारत सरकार</span>
          <span className="text-gray-400">|</span>
          <span className="font-medium text-gray-100">Government of India</span>
          <span className="text-gray-500 hidden md:inline">•</span>
          <span className="font-bold text-gray-100 hidden md:inline">उपभोक्ता मामले विभाग</span>
          <span className="text-gray-400 hidden md:inline">|</span>
          <span className="text-gray-200 hidden md:inline">Department of Consumer Affairs</span>
        </div>

        {/* Right Side: Inline links with small white icons */}
        <div className="flex items-center gap-3.5 text-[11px] text-gray-200">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-white" />
            <span>Home</span>
          </button>
          <span className="text-gray-600">|</span>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              alert("National Legal Metrology Portal\nDirectorate of Legal Metrology, Krishi Bhawan, New Delhi - 110001\nEmail: contact-metrology@gov.in\nToll Free: 1800-11-4000");
            }}
            className="flex items-center gap-1.5 text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5 text-white" />
            <span>Contact Us</span>
          </a>
          <span className="text-gray-600">|</span>

          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              alert("About NAWI Model Approval System\nStatutory regulatory authority under Section 19 of Legal Metrology Act, 2009 for pattern approval and testing of Non-Automatic Weighing Instruments in accordance with OIML R76-1:2006.");
            }}
            className="flex items-center gap-1.5 text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-white" />
            <span>About Us</span>
          </a>
          <span className="text-gray-600">|</span>

          <a
            href="#faqs"
            onClick={(e) => {
              e.preventDefault();
              alert("FAQs & Guidelines\n1. OIML R76 accuracy class limits (I, II, III, IIII)\n2. Permissible MPE calculations (Clause 3.5.1)\n3. Testing routines: Accuracy, Repeatability, Eccentricity, Discrimination, Warm-up\n4. Section 19 model approval certification procedures");
            }}
            className="flex items-center gap-1.5 text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-white" />
            <span>FAQs/Help</span>
          </a>
          <span className="text-gray-600">|</span>

          <a
            href="#sitemap"
            onClick={(e) => {
              e.preventDefault();
              alert("Portal Site Map\n- Dashboard Overview\n- Instrument Registry\n- Model Approval Applications\n- Verification Test Bench\n- Statutory Reviews\n- Audit Trail\n- Official Certificate Repository");
            }}
            className="flex items-center gap-1.5 text-white hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Map className="w-3.5 h-3.5 text-white" />
            <span>Site Map</span>
          </a>
        </div>
      </div>
    </div>
  );
}
