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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-orange-800/80 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-950/60 text-orange-400 border border-orange-800/60">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Respond to Correction Request
              </h3>
              <p className="text-xs text-slate-400">
                Application: <span className="font-mono text-indigo-400 font-semibold">{application.applicationId || application.id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Officer's / Reviewer's Correction Remarks */}
          <div className="rounded-xl border border-orange-900/60 bg-orange-950/20 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-1">
              Officer / Reviewer Remarks
            </p>
            <p className="text-xs text-slate-200 leading-relaxed italic">
              "{application.correctionNotes || application.reviewerRemarks || 'Please rectify tare mechanism accuracy readings and re-verify zero return drift.'}"
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Applicant Clarification / Rectification Notes *
            </label>
            <textarea
              rows={4}
              required
              value={responseNotes}
              onChange={(e) => setResponseNotes(e.target.value)}
              placeholder="Explain the adjustments made, attach revised technical documentation references, or clarify discrepancies..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !responseNotes.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-orange-600 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-50 transition-all shadow-md shadow-orange-600/20"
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
