import { createClient } from '@/lib/supabase/client'
import type { TranslationExercise, HskLevel, TranslationDirection } from '@/types'

export interface TranslationPayload {
  source_text: string
  target_text: string
  direction: TranslationDirection
  hsk_level: HskLevel
}

export async function getTranslationExercises(
  levels: HskLevel[],
  direction?: TranslationDirection,
  limit = 10
): Promise<TranslationExercise[]> {
  const supabase = createClient()
  let query = supabase.from('translation_exercises').select('*').in('hsk_level', levels).limit(limit)
  if (direction) query = query.eq('direction', direction)
  const { data } = await query
  if (!data?.length) return []
  return [...data].sort(() => Math.random() - 0.5)
}

export async function getAllTranslationExercises(levels?: HskLevel[]): Promise<TranslationExercise[]> {
  const supabase = createClient()
  let query = supabase.from('translation_exercises').select('*').order('hsk_level').order('direction')
  if (levels?.length) query = query.in('hsk_level', levels)
  const { data } = await query
  return data ?? []
}

export async function createTranslationExercise(payload: TranslationPayload): Promise<TranslationExercise> {
  const supabase = createClient()
  const { data, error } = await supabase.from('translation_exercises').insert(payload).select().single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateTranslationExercise(id: string, payload: TranslationPayload): Promise<TranslationExercise> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('translation_exercises')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteTranslationExercise(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('translation_exercises').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function bulkInsertTranslationExercises(rows: TranslationPayload[]): Promise<{ inserted: number; errors: string[] }> {
  const supabase = createClient()
  const errors: string[] = []
  let inserted = 0
  for (let i = 0; i < rows.length; i += 50) {
    const chunk = rows.slice(i, i + 50)
    const { error } = await supabase.from('translation_exercises').insert(chunk)
    if (error) errors.push(`Rows ${i + 1}–${i + chunk.length}: ${error.message}`)
    else inserted += chunk.length
  }
  return { inserted, errors }
}
