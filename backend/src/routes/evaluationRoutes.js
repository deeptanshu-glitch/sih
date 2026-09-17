import express from 'express';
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
import { authenticate, authorize } from '../middleware/auth.js';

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

router
  .route('/:id/attachments')
  .post(authorize(['admin', 'reviewer', 'engineer']), addAttachment);

// 2. Evaluation Core CRUD Endpoints
router
  .route('/')
  .post(authorize(['admin', 'reviewer', 'engineer']), createEvaluation)
  .get(authorize(['admin', 'reviewer', 'engineer']), getEvaluations);

router
  .route('/:id')
  .get(authorize(['admin', 'reviewer', 'engineer']), getEvaluationById)
  .put(authorize(['admin', 'reviewer', 'engineer']), updateEvaluation)
  .delete(authorize(['admin']), deleteEvaluation);

export default router;

