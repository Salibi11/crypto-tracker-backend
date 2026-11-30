import express from 'express';
import { createAlert, getAlerts, deleteAlert } from '../controllers/alertController.js';
import { guard, isUpgraded } from '../middlewares/guard.js';

const router = express.Router();

router.post('/', guard, isUpgraded, createAlert);

router.get('/', guard, getAlerts);

router.delete('/:id', guard, deleteAlert);

export default router;
