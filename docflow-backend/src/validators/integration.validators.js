import { z } from 'zod';

export const sendMailSchema = z.object({
  body: z.object({
    to: z.array(z.string().email('Invalid email')),
    subject: z.string().min(1, 'Subject is required'),
    body: z.string().min(1, 'Body is required'),
    jobId: z.string().min(1, 'Job ID is required'),
  }),
});

export const saveOneDriveSchema = z.object({
  body: z.object({
    jobId: z.string().min(1, 'Job ID is required'),
    folderPath: z.string().optional(),
  }),
});
