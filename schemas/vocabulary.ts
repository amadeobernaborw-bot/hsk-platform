import { z } from 'zod'
import type { VocabularyPayload } from './vocabulary.types'

export type { VocabularyPayload }

// Used by react-hook-form — no transforms, only validation
export const vocabularyFormSchema = z.object({
  hanzi: z.string().min(1, 'Required'),
  simplified: z.string().min(1, 'Required'),
  traditional: z.string().optional(),
  pinyin: z.string().min(1, 'Required'),
  translation: z.string().min(1, 'Required'),
  hsk_level: z.coerce.number().int().min(1).max(3),
  stroke_count: z.union([z.coerce.number().int().positive(), z.literal(''), z.undefined()]),
  radical: z.string().optional(),
  components: z.string().optional(),
})

export type VocabularyFormValues = z.infer<typeof vocabularyFormSchema>

// Converts form values to DB-ready payload
export function toVocabularyPayload(values: VocabularyFormValues): VocabularyPayload {
  return {
    hanzi: values.hanzi,
    simplified: values.simplified,
    traditional: values.traditional || undefined,
    pinyin: values.pinyin,
    translation: values.translation,
    hsk_level: values.hsk_level as 1 | 2 | 3,
    stroke_count: values.stroke_count === '' || values.stroke_count === undefined
      ? undefined
      : Number(values.stroke_count),
    radical: values.radical || undefined,
    components: values.components
      ? values.components.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined,
  }
}

// Used for CSV import validation
export const csvVocabularyRowSchema = z.object({
  hanzi: z.string().min(1),
  simplified: z.string().min(1),
  traditional: z.string().optional(),
  pinyin: z.string().min(1),
  translation: z.string().min(1),
  hsk_level: z.coerce.number().int().min(1).max(3),
  stroke_count: z.coerce.number().int().positive().optional(),
  radical: z.string().optional(),
  components: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined)),
})
