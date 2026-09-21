import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  Send, 
  CheckCircle2, 
  FileText,
  Building2
} from 'lucide-react';

export default function CorrectionResponseModal({ isOpen, onClose, application, onSendCorrectionResponse }) {
  const [responseNotes, setResponseNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !application) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!responseNotes.trim()) return;
    setIsSubmitting(true);
    onSendCorrectionResponse(application.id || application._id, responseNotes);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg rounded-lg border border-[#D1D5DB] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-[3px] bg-amber-50 text-amber-800 border border-amber-300">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#003366]">
                Respond to Correction Request
              </h3>
              <p className="text-xs text-slate-500">
                Application: <span className="font-mono text-[#003366] font-semibold">{application.applicationId || application.id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-[3px] p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Officer's / Reviewer's Correction Remarks */}
          <div className="rounded-[3px] border border-amber-300 bg-amber-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-1">
              Officer / Reviewer Remarks
            </p>
            <p className="text-xs text-slate-800 leading-relaxed italic">
              "{application.correctionNotes || application.reviewerRemarks || 'Please rectify tare mechanism accuracy readings and re-verify zero return drift.'}"
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Applicant Clarification / Rectification Notes *
            </label>
            <textarea
              rows={4}
              required
              value={responseNotes}
              onChange={(e) => setResponseNotes(e.target.value)}
              placeholder="Explain the adjustments made, attach revised technical documentation references, or clarify discrepancies..."
              className="w-full rounded-[3px] border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#003366] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[3px] border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !responseNotes.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-[3px] bg-[#003366] text-xs font-semibold text-white hover:bg-[#002244] disabled:opacity-50 transition-all shadow-xs cursor-pointer border border-[#002244]"
            >
              <Send className="w-4 h-4" />
              <span>Submit Rectification</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
