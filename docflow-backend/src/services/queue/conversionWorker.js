import { conversionQueue } from '../../config/bull.js';
import Job from '../../models/Job.js';
import User from '../../models/User.js';
import { getBuffer, uploadBuffer, generateSignedUrl } from '../storage/s3Service.js';
import { extractTextFromBuffer, extractTablesFromBuffer, isScannedPDF } from '../pdf/pdfExtractor.js';
import { ocrPdfBuffer } from '../pdf/ocrExtractor.js';
import { parseBankStatement } from '../parsers/bankParser.js';
import { generateBankStatementExcel } from '../excel/excelGenerator.js';
import { generateWord } from '../word/wordGenerator.js';
import { updateJobProgress, updateJobError } from './jobHelpers.js';
import logger from '../../utils/logger.js';
import { PDFDocument } from 'pdf-lib';

conversionQueue.process(2, async (jobData) => {
  const { jobId } = jobData.data;
  
  const job = await Job.findById(jobId).populate('user');
  if (!job) throw new Error(`Job not found: ${jobId}`);

  try {
    job.status = 'processing';
    job.processingStartedAt = new Date();
    await updateJobProgress(job, 10);

    // 4. Download file buffer
    const pdfBuffer = await getBuffer(job.originalFile.s3Key);
    await updateJobProgress(job, 20);

    // 6. Detect if scanned 
    const isScanned = await isScannedPDF(pdfBuffer);
    job.metadata = job.metadata || {};
    job.metadata.isScanned = isScanned;
    
    let text = '';
    let tableRows = [];

    // 7. Extract
    if (isScanned && job.conversionType !== 'pdf-compress') {
      text = await ocrPdfBuffer(pdfBuffer);
      // OCR doesn't give tables easily, will pass text to parser
    } else if (job.conversionType !== 'pdf-compress') {
      const textData = await extractTextFromBuffer(pdfBuffer);
      text = textData.text;
      tableRows = await extractTablesFromBuffer(pdfBuffer);
    }
    await updateJobProgress(job, 40);

    let outputBuffer;
    let outputFilename;
    let outputMimeType;
    let transactionCount = 0;

    const originalName = job.originalFile.name.replace(/\.[^/.]+$/, '');

    // 9. Process by type
    if (job.conversionType === 'bank-to-excel') {
      const parseResult = await parseBankStatement(pdfBuffer, { 
        extractedText: text, 
        tableRows,
        bankFormat: job.bankFormat 
      });
      await updateJobProgress(job, 60);
      
      transactionCount = parseResult.transactions.length;
      outputBuffer = await generateBankStatementExcel(parseResult, job.options);
      
      await updateJobProgress(job, 80);
      outputFilename = `${originalName}-converted.xlsx`;
      outputMimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
    } else if (job.conversionType === 'pdf-to-word') {
      outputBuffer = await generateWord(text, job.options);
      outputFilename = `${originalName}.docx`;
      outputMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      
    } else if (job.conversionType === 'pdf-compress') {
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      // rudimentary compression by omitting objects/removing unused
      outputBuffer = Buffer.from(await pdfDoc.save({ useObjectStreams: true }));
      outputFilename = `${originalName}-compressed.pdf`;
      outputMimeType = 'application/pdf';
    }

    // 10. Upload
    const outputKey = `outputs/${job.user._id.toString()}/${jobId}/${outputFilename}`;
    const uploaded = await uploadBuffer(outputBuffer, outputKey, outputMimeType);
    
    // 11. Generate URL
    const signedUrl = await generateSignedUrl(outputKey, 7 * 24 * 60 * 60);
    
    await updateJobProgress(job, 95);

    // 13. Update Job
    job.status = 'completed';
    job.outputFile = {
      name: outputFilename,
      size: outputBuffer.length,
      mimeType: outputMimeType,
      s3Key: outputKey,
      url: uploaded.url,
      signedUrl,
      signedUrlExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };
    job.metadata.transactionCount = transactionCount;
    job.metadata.processingTimeMs = Date.now() - job.processingStartedAt.getTime();
    job.completedAt = new Date();
    await updateJobProgress(job, 100);

    // 14. Update User
    const user = await User.findById(job.user._id);
    user.storageUsedBytes += outputBuffer.length;
    await user.save();

  } catch (error) {
    logger.error(`Job processing failed: ${jobId}`, error);
    await updateJobError(job, error);
    throw error;
  }
});

conversionQueue.on('progress', async (bullJob, progress) => {
  // Can sync with UI here or we handled it directly above
});
