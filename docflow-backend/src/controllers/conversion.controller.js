import Job from '../models/Job.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBuffer, deleteFile, generateSignedUrl } from '../services/storage/s3Service.js';
import { conversionQueue } from '../config/bull.js';
import { v4 as uuidv4 } from 'uuid';

const MAX_JOBS_FREE_TIER = parseInt(process.env.MAX_JOBS_FREE_TIER, 10) || 20;

export const uploadAndEnqueue = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No file uploaded');
  }

  const { conversionType, bankFormat } = req.body;
  
  let parsedOptions = {};
  if (req.body.options) {
    try {
      parsedOptions = JSON.parse(req.body.options);
    } catch (e) {
      // Ignored
    }
  }

  if (req.user.tier === 'free' && req.user.jobCount >= MAX_JOBS_FREE_TIER) {
    throw ApiError.forbidden('Free tier limit reached');
  }

  const fileExt = req.file.originalname.split('.').pop() || 'pdf';
  const fileKey = `uploads/${req.user._id}/${uuidv4()}.${fileExt}`;

  const { key, url } = await uploadBuffer(req.file.buffer, fileKey, req.file.mimetype);

  const job = await Job.create({
    user: req.user._id,
    status: 'queued',
    conversionType,
    bankFormat,
    options: parsedOptions,
    originalFile: {
      name: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      s3Key: key,
      url,
    },
  });

  const bullJob = await conversionQueue.add(
    { jobId: job._id },
    {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    }
  );

  job.queueJobId = bullJob.id;
  await job.save();

  req.user.jobCount += 1;
  req.user.storageUsedBytes += req.file.size;
  await req.user.save();

  res.status(202).json({ success: true, job });
});

export const getJobs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const skip = (page - 1) * limit;

  const query = { user: req.user._id };
  if (req.query.status) query.status = req.query.status;
  if (req.query.conversionType) query.conversionType = req.query.conversionType;

  const total = await Job.countDocuments(query);
  const jobs = await Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

  for (const job of jobs) {
    if (job.status === 'completed' && job.outputFile && job.outputFile.signedUrlExpiresAt) {
      if (new Date(job.outputFile.signedUrlExpiresAt) < new Date(Date.now() + 10 * 60 * 1000)) {
        const url = await generateSignedUrl(job.outputFile.s3Key, 15 * 60);
        job.outputFile.signedUrl = url;
        job.outputFile.signedUrlExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await job.save();
      }
    }
  }

  res.status(200).json({
    success: true,
    data: jobs,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError.notFound('Job not found');
  if (!job.user.equals(req.user._id)) throw ApiError.forbidden('Not authorized');

  if (job.status === 'completed' && job.outputFile) {
    if (!job.outputFile.signedUrlExpiresAt || new Date(job.outputFile.signedUrlExpiresAt) < new Date(Date.now() + 10 * 60 * 1000)) {
      const url = await generateSignedUrl(job.outputFile.s3Key, 15 * 60);
      job.outputFile.signedUrl = url;
      job.outputFile.signedUrlExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await job.save();
    }
  }

  res.status(200).json({ success: true, job });
});

export const downloadFile = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError.notFound('Job not found');
  if (!job.user.equals(req.user._id)) throw ApiError.forbidden('Not authorized');
  if (!job.outputFile || !job.outputFile.s3Key) throw ApiError.badRequest('Output file not available');

  const signedUrl = await generateSignedUrl(job.outputFile.s3Key, 15 * 60);
  res.redirect(302, signedUrl);
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError.notFound('Job not found');
  if (!job.user.equals(req.user._id)) throw ApiError.forbidden('Not authorized');

  if (job.status === 'processing') {
    const bullJob = await conversionQueue.getJob(job.queueJobId);
    if (bullJob) await bullJob.remove();
  }

  if (job.originalFile?.s3Key) await deleteFile(job.originalFile.s3Key);
  let freedSpace = job.originalFile?.size || 0;

  if (job.outputFile?.s3Key) {
    await deleteFile(job.outputFile.s3Key);
    freedSpace += job.outputFile?.size || 0;
  }

  await Job.findByIdAndDelete(job._id);

  req.user.storageUsedBytes = Math.max(0, req.user.storageUsedBytes - freedSpace);
  await req.user.save();

  res.status(204).send();
});

export const retryJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw ApiError.notFound('Job not found');
  if (!job.user.equals(req.user._id)) throw ApiError.forbidden('Not authorized');
  if (job.status !== 'failed') throw ApiError.badRequest('Only failed jobs can be retried');

  job.status = 'queued';
  job.progress = 0;
  job.error = undefined;
  
  const bullJob = await conversionQueue.add(
    { jobId: job._id },
    { attempts: 3, backoff: { type: 'exponential', delay: 2000 } }
  );
  
  job.queueJobId = bullJob.id;
  await job.save();

  res.status(200).json({ success: true, job });
});
