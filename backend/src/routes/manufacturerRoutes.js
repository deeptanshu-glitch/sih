import express from 'express';
import {
  createManufacturer,
  getManufacturers,
  getManufacturerById,
  updateManufacturer,
  deleteManufacturer,
} from '../controllers/manufacturerController.js';

const router = express.Router();

router.route('/')
  .post(createManufacturer)
  .get(getManufacturers);

router.route('/:id')
  .get(getManufacturerById)
  .put(updateManufacturer)
  .delete(deleteManufacturer);

export default router;
