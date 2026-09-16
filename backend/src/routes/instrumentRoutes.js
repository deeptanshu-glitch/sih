import express from 'express';
import {
  createInstrument,
  getInstruments,
  getInstrumentById,
  updateInstrument,
  deleteInstrument,
} from '../controllers/instrumentController.js';

const router = express.Router();

router.route('/')
  .post(createInstrument)
  .get(getInstruments);

router.route('/:id')
  .get(getInstrumentById)
  .put(updateInstrument)
  .delete(deleteInstrument);

export default router;
