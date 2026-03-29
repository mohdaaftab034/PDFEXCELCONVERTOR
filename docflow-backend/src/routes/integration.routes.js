import express from 'express';
import {
  connectOutlook,
  outlookCallback,
  getStatus,
  disconnect,
  sendViaOutlook,
  saveToDrive,
} from '../controllers/integration.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { sendMailSchema, saveOneDriveSchema } from '../validators/integration.validators.js';

const router = express.Router();

router.get('/outlook/connect', authenticate, connectOutlook);
router.get('/outlook/callback', outlookCallback); // No authenticate here (Oauth redirect)
router.get('/outlook/status', authenticate, getStatus);
router.delete('/outlook/disconnect', authenticate, disconnect);
router.post('/outlook/send', authenticate, validate(sendMailSchema), sendViaOutlook);
router.post('/onedrive/save', authenticate, validate(saveOneDriveSchema), saveToDrive);

export default router;
