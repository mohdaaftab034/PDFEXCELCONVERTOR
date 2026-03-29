import express from 'express';
import {
  uploadAndEnqueue,
  getJobs,
  getJobById,
  downloadFile,
  deleteJob,
  retryJob,
} from '../controllers/conversion.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { uploadLimiter } from '../middleware/rateLimiter.middleware.js';
import {
  uploadConversionSchema,
  getJobsSchema,
} from '../validators/conversion.validators.js';

const router = express.Router();

router.use(authenticate);

router.post('/upload', uploadLimiter, uploadSingle, validate(uploadConversionSchema), uploadAndEnqueue);
router.get('/', validate(getJobsSchema), getJobs);
router.get('/:id', getJobById);
router.get('/:id/download', downloadFile);
router.delete('/:id', deleteJob);
router.post('/:id/retry', retryJob);

export default router;
