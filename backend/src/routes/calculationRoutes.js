import express from 'express';
import {
  calculateTestForEvaluation,
  calculateStandaloneTest,
  calculateMPEEndpoint,
  classifyInstrumentEndpoint,
  testApplicabilityEndpoint,
  calculateEvaluationOverallVerdictEndpoint,
  listRules,
  updateRule,
} from '../controllers/calculationController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Apply auth hooks (compatible with Member 6)
router.use(authenticate);

// 1. Member 3 Test Calculation API for an Evaluation
router.post(
  '/evaluations/:evaluationId/tests/:testType/calculate',
  authorize(['admin', 'reviewer', 'engineer']),
  calculateTestForEvaluation
);

// 2. Standalone Test Calculation API (e.g. for testing observations before saving)
router.post(
  '/compliance/calculate',
  authorize(['admin', 'reviewer', 'engineer']),
  calculateStandaloneTest
);

// 3. Central MPE Endpoint
router.post(
  '/compliance/calculate-mpe',
  authorize(['admin', 'reviewer', 'engineer']),
  calculateMPEEndpoint
);

// 4. Instrument Classification Endpoint
router.post(
  '/compliance/classify',
  authorize(['admin', 'reviewer', 'engineer']),
  classifyInstrumentEndpoint
);

// 5. Test Applicability Endpoint
router.post(
  '/compliance/test-applicability',
  authorize(['admin', 'reviewer', 'engineer']),
  testApplicabilityEndpoint
);

// 6. Overall Evaluation Verdict Endpoint
router.post(
  '/evaluations/:evaluationId/overall-verdict',
  authorize(['admin', 'reviewer', 'engineer']),
  calculateEvaluationOverallVerdictEndpoint
);

// 7. Member 6 Admin RuleConfig Endpoints
router.get(
  '/compliance/rules',
  authorize(['admin', 'reviewer', 'engineer']),
  listRules
);

router.put(
  '/compliance/rules/:ruleId',
  authorize(['admin']),
  updateRule
);

export default router;
