import express from 'express';
import {
  getAllRules,
  getRuleById,
  createRule,
  updateRule,
  deleteRule,
} from '../controllers/ruleConfigController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Read routes - accessible by authenticated users (admin, reviewer, engineer)
router.get('/rules', authenticate, getAllRules);
router.get('/rules/:ruleId', authenticate, getRuleById);

// Admin-only mutation routes
router.post('/rules', authenticate, authorize('admin'), createRule);
router.put('/rules/:ruleId', authenticate, authorize('admin'), updateRule);
router.delete('/rules/:ruleId', authenticate, authorize('admin'), deleteRule);

export default router;
