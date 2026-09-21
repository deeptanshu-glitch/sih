import express from 'express';
import multer from 'multer';
import {
  handleAssistantQuery,
  handleExtractOCR,
  handleRecommendTests,
} from '../controllers/aiController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB limit for technical docs/PDFs
  },
});

const router = express.Router();

// 1. AI Legal Metrology Assistant (R76 Knowledge Base QA) - Supports both /assistant and /chat
router.post('/assistant', handleAssistantQuery);
router.post('/chat', handleAssistantQuery);
router.get('/assistant', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'AI Metrology Assistant Endpoint Operational' });
});

// 2. AI Document Checker & OCR Extraction
router.post('/extract-ocr', upload.single('file'), handleExtractOCR);

// 3. Intelligent Test Recommendation
router.post('/recommend-tests', handleRecommendTests);

export default router;
