import { z } from 'zod'

export const SendOtpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
})

export const VerifyOtpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  otp:   z.string().length(6, 'OTP must be exactly 6 digits'),
})

export const RegisterSchema = z.object({
  name:         z.string().min(2, 'Name too short').max(100, 'Name too long'),
  primary_role: z.enum(['MAALIK', 'KIRAYDAAR', 'BOTH']),
  language:     z.enum(['EN', 'HI', 'HNG']).default('HNG'),
  current_city: z.string().optional(),
})

export type SendOtpInput    = z.infer<typeof SendOtpSchema>
export type VerifyOtpInput  = z.infer<typeof VerifyOtpSchema>
export type RegisterInput   = z.infer<typeof RegisterSchema>
