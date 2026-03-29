import { z } from 'zod';

export const uploadConversionSchema = z.object({
  body: z.object({
    conversionType: z.enum(['bank-to-excel', 'pdf-to-word', 'pdf-compress']),
    bankFormat: z.string().optional(),
    options: z.string().optional(), // usually sent as JSON string in form-data
  }),
});

export const getJobsSchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).default('1'),
    limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
    status: z.enum(['queued', 'processing', 'completed', 'failed']).optional(),
    conversionType: z.enum(['bank-to-excel', 'pdf-to-word', 'pdf-compress']).optional(),
  }),
});
