import express from 'express';
import { verifyPublicReport } from '../controllers/publicController.js';

const router = express.Router();

// Public, unauthenticated certificate / report verification endpoint
router.get('/verify/:reportId', verifyPublicReport);

export default router;
