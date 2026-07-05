import { z } from 'zod'

export const authFormSchema = z.object({
  email: z.string().min(1, 'Required').email('Invalid email address'),
  password: z.string().min(6, 'Must be at least 6 characters'),
})

export type AuthFormValues = z.infer<typeof authFormSchema>
