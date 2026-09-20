import express from 'express';
import {
  createInstrument,
  getInstruments,
  getInstrumentById,
  updateInstrument,
  deleteInstrument,
} from '../controllers/instrumentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.route('/')
  .post(authorize('admin', 'reviewer', 'engineer'), createInstrument)
  .get(authorize('admin', 'reviewer', 'engineer'), getInstruments);

router.route('/:id')
  .get(authorize('admin', 'reviewer', 'engineer'), getInstrumentById)
  .put(authorize('admin', 'engineer'), updateInstrument)
  .delete(authorize('admin'), deleteInstrument);

export default router;
