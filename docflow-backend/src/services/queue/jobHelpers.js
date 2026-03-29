import Job from '../../models/Job.js';

export async function updateJobError(job, error) {
  job.status = 'failed';
  job.error = {
    message: error.message,
    stack: error.stack,
    code: error.code || 'INTERNAL_ERROR',
  };
  await job.save();
}

export async function updateJobProgress(job, progress) {
  job.progress = progress;
  await job.save();
}
