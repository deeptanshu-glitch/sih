import express from 'express';
import multer from 'multer';
import {
  createEvaluation,
  getEvaluations,
  getEvaluationById,
  updateEvaluation,
  deleteEvaluation,
  submitApplication,
  assignInspector,
  claimEvaluation,
  getComplianceStatus,
  completeEvaluation,
  approveApplication,
  rejectApplication,
  requestCorrection,
  submitCorrectionResponse,
  getVaultDocuments,
  addVaultDocument,
  updateVaultDocumentStatus,
  getEvaluationAuditLogs,
} from '../controllers/evaluationController.js';
import {
  generateReport,
  downloadPdfReport,
  downloadDocxReport,
  signReport,
  addAttachment,
  getReportData,
} from '../controllers/reportController.js';
import {
  uploadAttachment,
  getAttachmentsByEvaluation,
} from '../controllers/attachmentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

const router = express.Router();

router.use(authenticate);

// 1. Workflow State Transition Routes
router.post('/:id/submit', authorize('manufacturer', 'applicant', 'admin'), submitApplication);
router.post('/:id/assign', authorize('admin'), assignInspector);

router.route('/:id/claim')
  .post(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .put(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .patch(authorize('inspector', 'engineer', 'admin'), claimEvaluation);

router.route('/claim/:id')
  .post(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .put(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .patch(authorize('inspector', 'engineer', 'admin'), claimEvaluation);

router.route('/claim')
  .post(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .put(authorize('inspector', 'engineer', 'admin'), claimEvaluation)
  .patch(authorize('inspector', 'engineer', 'admin'), claimEvaluation);

router.get('/:id/compliance', getComplianceStatus);
router.route('/:id/complete')
  .post(authorize('inspector', 'engineer', 'admin'), completeEvaluation)
  .put(authorize('inspector', 'engineer', 'admin'), completeEvaluation)
  .patch(authorize('inspector', 'engineer', 'admin'), completeEvaluation);
router.post('/:id/approve', authorize('approving_authority', 'reviewer', 'admin'), approveApplication);
router.post('/:id/reject', authorize('approving_authority', 'reviewer', 'admin'), rejectApplication);
router.post('/:id/request-correction', authorize('approving_authority', 'reviewer', 'admin'), requestCorrection);
router.post('/:id/correction-response', authorize('manufacturer', 'applicant', 'admin'), submitCorrectionResponse);
router.get('/:id/audit-logs', getEvaluationAuditLogs);

// 2. Report Endpoints
router.route('/:id/generate-report')
  .post(authorize('admin', 'approving_authority', 'reviewer', 'inspector', 'engineer'), generateReport);
router.route('/:id/generate')
  .post(authorize('admin', 'approving_authority', 'reviewer', 'inspector', 'engineer'), generateReport)
  .put(authorize('admin', 'approving_authority', 'reviewer', 'inspector', 'engineer'), generateReport);

router.route('/:id/report/pdf')
  .get(downloadPdfReport);

router.route('/:id/report/docx')
  .get(downloadDocxReport);

router.route('/:id/report/data')
  .get(getReportData);

router.route('/:id/sign-report')
  .post(authorize('admin', 'approving_authority', 'reviewer'), signReport);
router.route('/:id/sign')
  .post(authorize('admin', 'approving_authority', 'reviewer'), signReport)
  .put(authorize('admin', 'approving_authority', 'reviewer'), signReport);

// 3. Document Vault Endpoints
router.route('/:id/documents')
  .get(getVaultDocuments)
  .post(upload.single('file'), addVaultDocument);

router.route('/:id/documents/:docId/status')
  .patch(authorize('admin', 'approving_authority', 'reviewer', 'inspector', 'engineer'), updateVaultDocumentStatus);

// 4. File Attachment Endpoints
router.route('/:evaluationId/attachments')
  .post(upload.single('file'), (req, res, next) => {
    if (req.file) {
      return uploadAttachment(req, res, next);
    }
    return addAttachment(req, res, next);
  })
  .get(getAttachmentsByEvaluation);

// 5. Evaluation Core CRUD Endpoints
router.route('/')
  .post(createEvaluation)
  .get(getEvaluations);

router.route('/:id')
  .get(getEvaluationById)
  .put(updateEvaluation)
  .delete(authorize('admin'), deleteEvaluation);

export default router;
