import { z } from 'zod';
export const logbookSchema = z.object({
  companyName: z.string().trim().min(1).max(200), contactName: z.string().trim().min(1).max(200),
  phone: z.string().max(40).nullable().optional(), email: z.union([z.email(), z.literal('')]).nullable().optional(),
  businessType: z.string().min(1).max(200), projectInterest: z.string().min(1).max(500),
  status: z.enum(['Interested', 'Not Interested', 'Follow-up', 'Closed', 'Web Inquiry']).optional(),
  source: z.string().max(100).optional(), notes: z.string().max(10000).nullable().optional(),
});
