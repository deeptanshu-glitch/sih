import express from 'express';
import multer from 'multer';
import {
  createEvaluation,
  getEvaluations,
  getEvaluationById,
  updateEvaluation,
  deleteEvaluation,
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

// 1. Report Endpoints (Member 4)
router
  .route('/:id/generate-report')
  .post(authorize(['admin', 'reviewer', 'engineer']), generateReport);

router
  .route('/:id/report/pdf')
  .get(downloadPdfReport);

router
  .route('/:id/report/docx')
  .get(downloadDocxReport);

router
  .route('/:id/report/data')
  .get(authorize(['admin', 'reviewer', 'engineer']), getReportData);

router
  .route('/:id/sign-report')
  .post(authorize(['admin', 'reviewer']), signReport);

// 2. Member 6 File Attachment Endpoints
router
  .route('/:evaluationId/attachments')
  .post(authorize(['admin', 'reviewer', 'engineer']), upload.single('file'), (req, res, next) => {
    if (req.file) {
      return uploadAttachment(req, res, next);
    }
    return addAttachment(req, res, next);
  })
  .get(authorize(['admin', 'reviewer', 'engineer']), getAttachmentsByEvaluation);

// 3. Evaluation Core CRUD Endpoints
router
  .route('/')
  .post(authorize(['admin', 'reviewer', 'engineer', 'applicant']), createEvaluation)
  .get(authorize(['admin', 'reviewer', 'engineer', 'applicant']), getEvaluations);

router
  .route('/:id')
  .get(authorize(['admin', 'reviewer', 'engineer', 'applicant']), getEvaluationById)
  .put(authorize(['admin', 'reviewer', 'engineer', 'applicant']), updateEvaluation)
  .delete(authorize(['admin']), deleteEvaluation);

export default router;
