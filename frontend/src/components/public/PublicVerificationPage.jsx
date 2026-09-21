import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Building2,
  Scale,
  Calendar,
  Award,
  QrCode,
  Printer,
  ExternalLink,
  ArrowLeft,
  FileCheck,
  FileText,
  Lock,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { verifyPublicCertificate } from '../../services/api';

export default function PublicVerificationPage({ initialReportId, onBackToPortal }) {
  const [queryId, setQueryId] = useState(initialReportId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [certData, setCertData] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Check URL params on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const verifyParam = urlParams.get('verify') || initialReportId;
    if (verifyParam) {
      setQueryId(verifyParam);
      handleVerify(verifyParam);
    } else {
      // Check pathname (e.g. /verify/IND-LM-2026-...)
      const pathParts = window.location.pathname.split('/');
      const verifyIdx = pathParts.indexOf('verify');
      if (verifyIdx !== -1 && pathParts[verifyIdx + 1]) {
        const idFromPath = decodeURIComponent(pathParts[verifyIdx + 1]);
        setQueryId(idFromPath);
        handleVerify(idFromPath);
      }
    }
  }, [initialReportId]);

  const handleVerify = async (idToSearch) => {
    const target = (idToSearch || queryId || '').trim();
    if (!target) return;

    setLoading(true);
    setError(null);
    setCertData(null);
    setHasSearched(true);

    try {
      const data = await verifyPublicCertificate(target);
      setCertData(data);
    } catch (err) {
      setError(err.message || 'Report not found or record is currently not public.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    handleVerify(queryId);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentVerifyUrl = certData?.verificationUrl || `${window.location.origin}/?verify=${encodeURIComponent(certData?.reportNumber || queryId)}`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top GIGW Header Bar */}
      <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
        <div className="bg-[#003366] text-white py-1 px-4 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>National Legal Metrology Public Verification Portal (OIML R-76)</span>
          </div>
          <div className="text-[11px] text-blue-100 hidden sm:block">
            Directorate of Legal Metrology • Department of Consumer Affairs
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#003366] text-white flex items-center justify-center font-bold text-lg shadow-xs">
              LM
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-[#003366]">
                National Legal Metrology Verification Portal
              </h1>
              <p className="text-xs text-slate-600">
                Statutory Certificate & Non-Automatic Weighing Instrument (NAWI) Approval Registry
              </p>
            </div>
          </div>

          {onBackToPortal && (
            <button
              onClick={onBackToPortal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-xs font-semibold shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Portal
            </button>
          )}
        </div>
      </header>

      {/* Main Search & Verification Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Search Box Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#003366] flex items-center justify-center border border-blue-200">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Public Certificate Authenticity Verification
              </h2>
              <p className="text-xs text-slate-600">
                Enter the official Report Number, Application Number, or Model ID printed on the instrument label.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder="e.g. IND-LM-2026-641505 or R76-2026-001"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                required
              />
              <span className="absolute right-3 top-3 text-slate-400">
                <QrCode className="w-4 h-4" />
              </span>
            </div>
            <button
              type="submit"
              disabled={loading || !queryId.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#003366] hover:bg-[#002244] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Verify Authenticity
                </>
              )}
            </button>
          </form>

          <div className="text-[11px] text-slate-500 flex items-center gap-2 pt-1">
            <span className="font-semibold text-slate-700">Quick Test IDs:</span>
            <button
              type="button"
              onClick={() => {
                setQueryId('IND-LM-2026-641505');
                handleVerify('IND-LM-2026-641505');
              }}
              className="text-[#003366] underline hover:text-blue-900 cursor-pointer font-mono"
            >
              IND-LM-2026-641505
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                setQueryId('IND-LM-2026-892110');
                handleVerify('IND-LM-2026-892110');
              }}
              className="text-[#003366] underline hover:text-blue-900 cursor-pointer font-mono"
            >
              IND-LM-2026-892110
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <XCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-rose-900">Certificate Verification Failed</h3>
            <p className="text-xs text-rose-700 max-w-md mx-auto">
              {error}
            </p>
            <p className="text-[11px] text-slate-500">
              Please check the Certificate/Report Number on the physical approval plate and try again.
            </p>
          </div>
        )}

        {/* Success Verified Record Card */}
        {certData && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden space-y-0">
            {/* Certificate Header Banner */}
            <div className="bg-[#003366] text-white p-6 border-b border-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold uppercase tracking-wider">
                    Official Record
                  </span>
                  <span className="text-xs text-blue-200 font-mono">
                    OIML R 76-1:2006 Standard
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white mt-1">
                  Pattern Approval Certificate Verification
                </h2>
                <p className="text-xs text-blue-100">
                  Government of India • Ministry of Consumer Affairs, Food & Public Distribution
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Verification Slip
                </button>
              </div>
            </div>

            {/* Verdict Highlight Bar */}
            <div
              className={`px-6 py-4 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                certData.overallVerdict === 'PASS'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-xs ${
                    certData.overallVerdict === 'PASS' ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                >
                  {certData.overallVerdict === 'PASS' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <AlertTriangle className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <div className="text-xs uppercase font-bold tracking-wider">
                    Verification Verdict: <span className="font-extrabold">{certData.overallVerdict}</span>
                  </div>
                  <div className="text-xs text-slate-700">
                    Application Status: <span className="font-semibold uppercase">{certData.status}</span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs">
                <div className="text-slate-500 text-[10px] uppercase font-bold">Issue / Approval Date</div>
                <div className="font-bold text-slate-900">{certData.issueDate}</div>
              </div>
            </div>

            {/* Main Details Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Column 1 & 2: Instrument & Approval Data */}
              <div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Report / Approval Number</span>
                    <p className="font-mono text-xs sm:text-sm font-bold text-[#003366]">
                      {certData.reportNumber}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Ref: {certData.applicationNumber}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Manufacturer / Brand</span>
                    <p className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#003366]" />
                      {certData.manufacturerName}
                    </p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg p-4 bg-white space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 pb-2">
                    <Scale className="w-3.5 h-3.5 text-[#003366]" />
                    Approved Metrological Specifications
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Model</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.modelName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Accuracy Class</span>
                      <p className="font-bold text-[#003366]">{certData.instrumentDetails.accuracyClass}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Max Capacity</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.maxCapacity}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Min Capacity</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.minCapacity}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Interval (e)</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.verificationScaleInterval}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Interval (d)</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.scaleInterval}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">No. of Intervals (n)</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.numberOfScaleIntervals}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Power Supply</span>
                      <p className="font-bold text-slate-900">{certData.instrumentDetails.powerSource}</p>
                    </div>
                  </div>
                </div>

                {/* Digital Signature & Authority Readiness Block */}
                <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-600">Digital Signature Status</span>
                    {certData.digitalSignature?.status === 'Signed' ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Digitally Signed & Sealed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px]">
                        System Generated
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700">
                    Authority: <span className="font-semibold">{certData.digitalSignature?.signedBy || 'Directorate of Legal Metrology, Government of India'}</span>
                  </p>
                  {certData.digitalSignature?.signatureHash && (
                    <p className="font-mono text-[10px] text-slate-500 truncate">
                      SHA-256 Seal: {certData.digitalSignature.signatureHash}
                    </p>
                  )}
                </div>
              </div>

              {/* Column 3: Live QR Code & Non-Confidentiality Seal */}
              <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3 text-center">
                <div className="p-2.5 bg-white rounded-lg border border-slate-300 shadow-xs">
                  <QRCodeSVG
                    value={currentVerifyUrl}
                    size={140}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-[#003366] font-bold block">
                    SCAN TO VERIFY AUTHENTICITY
                  </span>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    This cryptographic QR code anchors directly to this unauthenticated government record.
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy & Statutory Protection Footer Note */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-start gap-2 text-[11px] text-slate-600">
              <Lock className="w-4 h-4 text-[#003366] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800">Non-Confidential Statutory Notice: </span>
                {certData.legalDisclaimer ||
                  'This verification view discloses only verified legal metrology approval status and nominal instrument specifications in accordance with the Legal Metrology Act, 2009. Proprietary manufacturer circuit diagrams, internal lab test readings, and confidential R&D telemetry are strictly withheld.'}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#002244] text-white py-4 text-xs border-t border-blue-950 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-blue-200">
          <div>
            Legal Metrology Type Approval Public Registry • Government of India
          </div>
          <div>
            Adheres strictly to GIGW 3.0 Standard & ISO/IEC 17025 Integrity Guidelines
          </div>
        </div>
      </footer>
    </div>
  );
}
