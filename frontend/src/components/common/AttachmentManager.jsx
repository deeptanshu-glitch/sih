import React, { useState, useEffect } from 'react';
import { Paperclip, Upload, Image as ImageIcon, FileText, Trash2, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { uploadEvaluationAttachment } from '../../services/api';

export default function AttachmentManager({ evaluationId, initialAttachments = [], onUpdate }) {
  const [attachments, setAttachments] = useState(initialAttachments);
  const [selectedFile, setSelectedFile] = useState(null);
  const [type, setType] = useState('photo');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setAttachments(initialAttachments);
  }, [initialAttachments]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setError(null);
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Selected file size exceeds 10MB limit.');
      return;
    }

    setSelectedFile(file);
    if (!caption) {
      setCaption(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload.');
      return;
    }

    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      const token = localStorage.getItem('nawi_jwt_token');
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('type', type);
      formData.append('caption', caption || selectedFile.name);

      const res = await fetch(`/api/evaluations/${evaluationId || 'eval-001'}/attachments`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'File upload failed');
      }

      const newAtt = data.data;
      const updatedList = [newAtt, ...attachments];
      setAttachments(updatedList);
      if (onUpdate) onUpdate(updatedList);

      setMessage('File attached successfully!');
      setSelectedFile(null);
      setCaption('');
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      // Local fallback for offline mode
      const mockEntry = {
        id: `att-local-${Date.now()}`,
        _id: `att-local-${Date.now()}`,
        fileUrl: URL.createObjectURL(selectedFile),
        type,
        caption: caption || selectedFile.name,
        originalName: selectedFile.name,
        uploadedBy: 'Current Officer',
        uploadedAt: new Date().toISOString(),
      };
      const updatedList = [mockEntry, ...attachments];
      setAttachments(updatedList);
      if (onUpdate) onUpdate(updatedList);

      setMessage('Attached in local session.');
      setSelectedFile(null);
      setCaption('');
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-md border border-[#D9E0EA] bg-white p-4 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-[#D9E0EA] pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B3A82] flex items-center gap-1.5">
          <Paperclip className="w-4 h-4 text-[#0B3A82]" />
          Statutory Verification Attachments & Photos ({attachments.length})
        </h4>
        <span className="text-[10px] text-[#667085]">Max 10MB per file</span>
      </div>

      {message && (
        <div className="p-2.5 rounded bg-[#EAFBF0] border border-[#A3E9B9] text-[#16803C] text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded bg-[#FDF2F2] border border-[#F8B4B4] text-[#9B1C1C] text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* File Upload Box */}
      <form onSubmit={handleUpload} className="p-3 rounded bg-[#F5F7FA] border border-[#D9E0EA] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#172033] mb-1">Attachment Category</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded border border-[#D9E0EA] bg-white p-1.5 text-xs text-[#172033] focus:border-[#0B3A82]"
            >
              <option value="photo">Instrument Photo</option>
              <option value="nameplate">Nameplate / Serial Markings</option>
              <option value="seal">Metrological Stamp / Security Seal</option>
              <option value="diagram">Schematic / Wiring Diagram</option>
              <option value="document">Supporting Document (PDF/DOCX)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#172033] mb-1">Caption / Description</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Front display unit photo"
              className="w-full rounded border border-[#D9E0EA] bg-white p-1.5 text-xs text-[#172033] focus:border-[#0B3A82]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#172033] mb-1">Select File</label>
            <input
              type="file"
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx"
              className="w-full text-xs text-[#172033] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0B3A82] file:text-white hover:file:bg-[#082A5E] cursor-pointer"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading || !selectedFile}
          className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded bg-[#0B3A82] hover:bg-[#082A5E] text-white font-bold text-xs shadow-xs disabled:opacity-40 transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading Attachment...' : 'Upload & Link Attachment'}</span>
        </button>
      </form>

      {/* Attachments Grid */}
      {attachments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {attachments.map((att, idx) => (
            <div key={att._id || att.id || idx} className="p-2.5 rounded border border-[#D9E0EA] bg-white text-xs space-y-1.5 flex flex-col justify-between shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 overflow-hidden">
                  {att.type === 'document' ? (
                    <FileText className="w-4 h-4 text-[#0B3A82] shrink-0" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[#16803C] shrink-0" />
                  )}
                  <span className="font-bold text-[#172033] truncate text-[11px]">
                    {att.caption || att.originalName || 'Attachment'}
                  </span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-[#F5F7FA] text-[9px] font-bold uppercase text-[#667085] border border-[#D9E0EA] shrink-0">
                  {att.type}
                </span>
              </div>

              {att.fileUrl && (att.mimeType?.startsWith('image/') || att.type === 'photo' || att.type === 'nameplate' || att.type === 'seal') && (
                <div className="h-24 w-full bg-[#F5F7FA] rounded overflow-hidden border border-[#D9E0EA]">
                  <img src={att.fileUrl} alt={att.caption} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] text-[#667085] pt-1 border-t border-[#D9E0EA]">
                <span>{new Date(att.uploadedAt || Date.now()).toLocaleDateString()}</span>
                {att.fileUrl && (
                  <a
                    href={att.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0B3A82] font-bold flex items-center gap-1 hover:underline"
                  >
                    <Download className="w-3 h-3" />
                    <span>View / Download</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center text-[#667085] text-xs bg-[#F5F7FA] rounded border border-dashed border-[#D9E0EA]">
          No file attachments uploaded for this evaluation session yet.
        </div>
      )}
    </div>
  );
}
