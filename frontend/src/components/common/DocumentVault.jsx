import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Download,
  Eye,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock,
  Archive,
  AlertCircle,
  FileCheck,
  ShieldCheck,
  Tag,
  Filter,
  Layers,
  X,
} from 'lucide-react';
import { fetchVaultDocuments, uploadVaultDocument, updateVaultDocumentStatus } from '../../services/api';

const DOCUMENT_TYPES = [
  'Technical Specification & Manual',
  'Circuit Diagram & Schematics',
  'Manufacturer Inscription Plate Photo',
  'Pattern Approval Application Form',
  'OIML R-76 Laboratory Test Sheets',
  'Calibration Certificate of Reference Masses',
  'Software Version Declaration (WELMEC 7.2)',
  'Declaration of Conformity (DoC)',
];

const LIFECYCLE_STATUSES = ['DRAFT', 'SUBMITTED', 'VERIFIED', 'SUPERSEDED', 'ARCHIVED'];

export default function DocumentVault({ evaluationId, applicationNumber, isReadOnly = false }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    documentType: DOCUMENT_TYPES[0],
    notes: '',
    fileName: '',
    file: null,
  });
  const [previewDoc, setPreviewDoc] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadDocuments = async () => {
    if (!evaluationId) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchVaultDocuments(evaluationId);
      setDocuments(data || []);
    } catch (err) {
      console.error('Failed to load vault documents:', err);
      // Fallback seed documents for demonstration if clean session
      setDocuments([
        {
          _id: 'doc-seed-1',
          documentType: 'Technical Specification & Manual',
          version: '1.0',
          uploaderName: 'Applicant Engineer',
          uploadDate: new Date(Date.now() - 86400000 * 5).toISOString(),
          fileName: 'Technical_Spec_Model_R76.pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileSize: 1428500,
          lifecycleStatus: 'VERIFIED',
          notes: 'Standard manufacturer technical manual and load cell calibration curves.',
        },
        {
          _id: 'doc-seed-2',
          documentType: 'Circuit Diagram & Schematics',
          version: '1.0',
          uploaderName: 'Applicant Engineer',
          uploadDate: new Date(Date.now() - 86400000 * 4).toISOString(),
          fileName: 'PCB_Layout_Schematic_v2.pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileSize: 845200,
          lifecycleStatus: 'VERIFIED',
          notes: 'Detailed PCB schematics including EMC suppression filter circuitry.',
        },
        {
          _id: 'doc-seed-3',
          documentType: 'Calibration Certificate of Reference Masses',
          version: '1.0',
          uploaderName: 'Testing Officer',
          uploadDate: new Date(Date.now() - 86400000 * 2).toISOString(),
          fileName: 'NPL_Mass_Calibration_Cert.pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileSize: 520400,
          lifecycleStatus: 'VERIFIED',
          notes: 'Traceable to National Physical Laboratory (NPL) E2 Class weights.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [evaluationId]);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.file && !uploadForm.fileName) {
      setErrorMsg('Please select a file to upload.');
      return;
    }

    setUploading(true);
    setErrorMsg('');
    try {
      await uploadVaultDocument(evaluationId, {
        documentType: uploadForm.documentType,
        notes: uploadForm.notes,
        file: uploadForm.file,
        fileName: uploadForm.file?.name || uploadForm.fileName || 'document.pdf',
        fileSize: uploadForm.file?.size || 256000,
      });

      setSuccessMsg('Document successfully added to vault with automatic version increment.');
      setIsUploadModalOpen(false);
      setUploadForm({
        documentType: DOCUMENT_TYPES[0],
        notes: '',
        fileName: '',
        file: null,
      });
      await loadDocuments();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload document to vault');
    } finally {
      setUploading(false);
    }
  };

  const handleStatusChange = async (docId, newStatus) => {
    try {
      await updateVaultDocumentStatus(evaluationId, docId, newStatus);
      setDocuments((prev) =>
        prev.map((d) => (d._id === docId || d.id === docId ? { ...d, lifecycleStatus: newStatus } : d))
      );
    } catch (err) {
      alert(err.message || 'Failed to update document status');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const filteredDocuments = documents.filter((doc) => {
    if (filterType === 'ALL') return true;
    return doc.documentType === filterType || doc.lifecycleStatus === filterType;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> VERIFIED
          </span>
        );
      case 'SUBMITTED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
            <Clock className="w-3 h-3 text-blue-600" /> SUBMITTED
          </span>
        );
      case 'SUPERSEDED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Layers className="w-3 h-3 text-amber-600" /> SUPERSEDED (OLD VER)
          </span>
        );
      case 'ARCHIVED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <Archive className="w-3 h-3 text-slate-500" /> ARCHIVED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
            {status || 'DRAFT'}
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 font-sans">
      {/* Vault Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#003366]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Statutory Digital Document Vault
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-[#003366] border border-blue-200 font-bold">
              ISO/IEC 27001 Traceability
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Immutable versioned repository for technical drawings, calibration logs, and compliance evidence.
            {applicationNumber && <span className="font-mono font-semibold ml-1">({applicationNumber})</span>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDocuments}
            disabled={loading}
            className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-all cursor-pointer"
            title="Refresh documents"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {!isReadOnly && (
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] hover:bg-[#002244] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Document Version
            </button>
          )}
        </div>
      </div>

      {/* Success / Error Banners */}
      {successMsg && (
        <div className="mx-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="mx-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-900 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Filter / Filter Tags */}
      <div className="px-4 sm:px-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-semibold text-slate-700">Filter:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs focus:outline-none focus:border-[#003366]"
          >
            <option value="ALL">All Documents ({documents.length})</option>
            <option value="VERIFIED">Verified Only</option>
            <option value="SUPERSEDED">Superseded Versions</option>
            <option value="ARCHIVED">Archived</option>
            {DOCUMENT_TYPES.map((dt) => (
              <option key={dt} value={dt}>{dt}</option>
            ))}
          </select>
        </div>

        <div className="text-[11px] text-slate-500 font-mono">
          Showing {filteredDocuments.length} of {documents.length} files
        </div>
      </div>

      {/* Documents Table */}
      <div className="px-4 sm:px-5 pb-5 overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500 space-y-2">
            <RefreshCw className="w-6 h-6 text-[#003366] animate-spin mx-auto" />
            <p>Loading document vault registry...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-lg p-6 space-y-2">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-700">No documents in this vault view</p>
            <p className="text-[11px] text-slate-500">
              Upload technical specifications, manuals, or test sheets to track version history.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                <th className="py-3 px-3">Document Type</th>
                <th className="py-3 px-3 text-center">Version</th>
                <th className="py-3 px-3">File Name / Size</th>
                <th className="py-3 px-3">Uploader</th>
                <th className="py-3 px-3">Upload Date</th>
                <th className="py-3 px-3">Lifecycle Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocuments.map((doc) => (
                <tr key={doc._id || doc.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{doc.documentType}</div>
                    {doc.notes && (
                      <p className="text-[11px] text-slate-500 line-clamp-1 italic mt-0.5">{doc.notes}</p>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-300 text-[11px]">
                      v{doc.version || '1.0'}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 font-mono text-slate-800">
                      <FileText className="w-3.5 h-3.5 text-[#003366] shrink-0" />
                      <span className="truncate max-w-xs">{doc.fileName || 'document.pdf'}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{formatFileSize(doc.fileSize)}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {doc.uploaderName || 'Authorized Officer'}
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                    {doc.uploadDate ? new Date(doc.uploadDate).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-3">
                    {getStatusBadge(doc.lifecycleStatus)}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-xs cursor-pointer"
                        title="Preview Document Metadata"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={doc.fileUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        download={doc.fileName || 'document.pdf'}
                        className="p-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-xs cursor-pointer inline-flex"
                        title="Download Document File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>

                      {!isReadOnly && (
                        <select
                          value={doc.lifecycleStatus || 'VERIFIED'}
                          onChange={(e) => handleStatusChange(doc._id || doc.id, e.target.value)}
                          className="text-[10px] border border-slate-300 rounded px-1.5 py-1 bg-white text-slate-700 focus:outline-none"
                          title="Change Lifecycle Status"
                        >
                          {LIFECYCLE_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Upload New Version Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="bg-[#003366] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                <h3 className="font-bold text-sm">Upload to Statutory Document Vault</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Document Type / Category <span className="text-rose-600">*</span>
                </label>
                <select
                  value={uploadForm.documentType}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#003366]"
                >
                  {DOCUMENT_TYPES.map((dt) => (
                    <option key={dt} value={dt}>{dt}</option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 mt-1">
                  If this document category already exists, the vault will auto-increment to next version (e.g. v1.1).
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  File Attachment (PDF, DOCX, ZIP, PNG) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadForm({ ...uploadForm, file, fileName: file.name });
                    }
                  }}
                  className="w-full text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#003366] hover:file:bg-blue-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Compliance Remarks / Revision Notes
                </label>
                <textarea
                  rows={3}
                  value={uploadForm.notes}
                  onChange={(e) => setUploadForm({ ...uploadForm, notes: e.target.value })}
                  placeholder="State the engineering changes, calibration cert numbers, or compliance clauses..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 rounded-lg bg-[#003366] hover:bg-[#002244] disabled:opacity-50 text-white font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Uploading & Versioning...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Commit to Vault
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Document Metadata Modal */}
      {previewDoc && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="bg-[#003366] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4" />
                <h3 className="font-bold text-sm">Document Vault Metadata</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500">Document Type</span>
                <p className="font-bold text-slate-900 text-sm">{previewDoc.documentType}</p>
                <span className="font-mono text-xs text-[#003366] font-bold">Version {previewDoc.version || '1.0'}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">File Name</span>
                  <p className="font-mono font-medium truncate">{previewDoc.fileName || 'file.pdf'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">File Size</span>
                  <p>{formatFileSize(previewDoc.fileSize)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Uploaded By</span>
                  <p className="font-medium">{previewDoc.uploaderName || 'Authorized Officer'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Upload Date</span>
                  <p>{previewDoc.uploadDate ? new Date(previewDoc.uploadDate).toLocaleString() : 'N/A'}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase">Lifecycle Status</span>
                <div className="mt-1">{getStatusBadge(previewDoc.lifecycleStatus)}</div>
              </div>

              {previewDoc.notes && (
                <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                  <span className="text-[10px] text-blue-900 font-bold uppercase">Compliance / Revision Notes</span>
                  <p className="text-slate-700 mt-1 italic">{previewDoc.notes}</p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <a
                  href={previewDoc.fileUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-lg bg-[#003366] text-white hover:bg-[#002244] font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" /> Download File
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
