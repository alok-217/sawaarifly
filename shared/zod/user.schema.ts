import { z } from 'zod'

export const UpdateProfileSchema = z.object({
  name:         z.string().min(2).max(100).optional(),
  photo_url:    z.string().url('Invalid photo URL').optional(),
  current_city: z.string().max(50).optional(),
  language:     z.enum(['EN', 'HI', 'HNG']).optional(),
})

export const SubmitDocumentSchema = z.object({
  type:     z.enum(['AADHAAR', 'PAN', 'DRIVING_LICENSE']),
  file_url: z.string().url('Invalid file URL'),
})

export type UpdateProfileInput   = z.infer<typeof UpdateProfileSchema>
export type SubmitDocumentInput  = z.infer<typeof SubmitDocumentSchema>
