import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['queued', 'processing', 'completed', 'failed'],
    default: 'queued',
    index: true,
  },
  conversionType: {
    type: String,
    enum: ['bank-to-excel', 'pdf-to-word', 'pdf-compress'],
    required: true,
  },
  originalFile: {
    name: String,
    size: Number,
    mimeType: String,
    s3Key: String,
    url: String,
  },
  outputFile: {
    name: String,
    size: Number,
    mimeType: String,
    s3Key: String,
    url: String,
    signedUrl: String,
    signedUrlExpiresAt: Date,
  },
  bankFormat: {
    type: String,
  },
  options: {
    type: mongoose.Schema.Types.Mixed,
  },
  metadata: {
    pageCount: Number,
    isScanned: Boolean,
    transactionCount: Number,
    processingTimeMs: Number,
    workerVersion: String,
  },
  error: {
    message: String,
    stack: { type: String, select: false },
    code: String,
  },
  progress: {
    type: Number,
    default: 0,
  },
  queueJobId: String,
  processingStartedAt: Date,
  completedAt: Date,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  }
}, { timestamps: true });

jobSchema.index({ user: 1, createdAt: -1 });
jobSchema.index({ status: 1 });
jobSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
