import express from 'express';
import {
  createInstrument,
  getInstruments,
  getMyInstruments,
  getInstrumentById,
  updateInstrument,
  deleteInstrument,
} from '../controllers/instrumentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/my', authorize('manufacturer', 'applicant', 'admin'), getMyInstruments);
router.route('/')
  .post(authorize('admin', 'manufacturer', 'applicant'), createInstrument)
  .get(getInstruments);

router.route('/:id')
  .get(getInstrumentById)
  .put(authorize('admin', 'manufacturer', 'applicant'), updateInstrument)
  .delete(authorize('admin', 'manufacturer', 'applicant'), deleteInstrument);

export default router;
