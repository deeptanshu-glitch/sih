import express from 'express';
import {
  createManufacturer,
  getManufacturers,
  getManufacturerById,
  updateManufacturer,
  deleteManufacturer,
} from '../controllers/manufacturerController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.route('/')
  .post(authorize('admin', 'reviewer', 'engineer'), createManufacturer)
  .get(authorize('admin', 'reviewer', 'engineer'), getManufacturers);

router.route('/:id')
  .get(authorize('admin', 'reviewer', 'engineer'), getManufacturerById)
  .put(authorize('admin', 'engineer'), updateManufacturer)
  .delete(authorize('admin'), deleteManufacturer);

export default router;
