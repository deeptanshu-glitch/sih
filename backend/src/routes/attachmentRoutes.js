import express from 'express';
import multer from 'multer';
import {
  uploadAttachment,
  getAttachmentsByEvaluation,
  downloadAttachment,
  deleteAttachment,
} from '../controllers/attachmentController.js';
import { authenticate } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

const router = express.Router({ mergeParams: true });

// Evaluation-nested attachment routes (/api/evaluations/:evaluationId/attachments)
router.post('/evaluations/:evaluationId/attachments', authenticate, upload.single('file'), uploadAttachment);
router.get('/evaluations/:evaluationId/attachments', authenticate, getAttachmentsByEvaluation);

// Direct attachment routes (/api/attachments/:attachmentId)
router.get('/attachments/:attachmentId', authenticate, downloadAttachment);
router.delete('/attachments/:attachmentId', authenticate, deleteAttachment);

export default router;
