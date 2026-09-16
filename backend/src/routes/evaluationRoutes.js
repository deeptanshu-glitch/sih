import express from 'express';
import {
  createEvaluation,
  getEvaluations,
  getEvaluationById,
  updateEvaluation,
  deleteEvaluation,
} from '../controllers/evaluationController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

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
