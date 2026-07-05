import { createClient } from '@/lib/supabase/client'
import type { Vocabulary, HskLevel } from '@/types'
import type { VocabularyPayload } from '@/schemas/vocabulary.types'

export async function getVocabularyForStudy(
  userId: string,
  levels: HskLevel[],
  limit = 20
): Promise<(Vocabulary & { mastery_score: number })[]> {
  const supabase = createClient()

  const { data: vocab } = await supabase
    .from('vocabulary')
    .select('*')
    .in('hsk_level', levels)

  if (!vocab?.length) return []

  const { data: progress } = await supabase
    .from('user_vocabulary_progress')
    .select('vocabulary_id, mastery_score')
    .eq('user_id', userId)
    .in('vocabulary_id', vocab.map((v) => v.id))

  const masteryMap = new Map(progress?.map((p) => [p.vocabulary_id, p.mastery_score]) ?? [])

  const weighted = vocab.map((v) => ({
    ...v,
    mastery_score: masteryMap.get(v.id) ?? 0,
  }))

  // Lower mastery = higher weight = appears more often
  weighted.sort((a, b) => {
    const weightA = Math.random() * (100 - a.mastery_score + 10)
    const weightB = Math.random() * (100 - b.mastery_score + 10)
    return weightB - weightA
  })

  return weighted.slice(0, limit)
}

export async function getAllVocabulary(levels?: HskLevel[]): Promise<Vocabulary[]> {
  const supabase = createClient()
  let query = supabase.from('vocabulary').select('*').order('hsk_level').order('hanzi')
  if (levels?.length) query = query.in('hsk_level', levels)
  const { data } = await query
  return data ?? []
}

export async function createVocabulary(payload: VocabularyPayload): Promise<Vocabulary> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('vocabulary')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateVocabulary(id: string, payload: VocabularyPayload): Promise<Vocabulary> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('vocabulary')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteVocabulary(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('vocabulary').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function bulkInsertVocabulary(rows: VocabularyPayload[]): Promise<{ inserted: number; errors: string[] }> {
  const supabase = createClient()
  const errors: string[] = []
  let inserted = 0

  const CHUNK = 50
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK)
    const { error } = await supabase.from('vocabulary').insert(chunk)
    if (error) {
      errors.push(`Rows ${i + 1}–${i + chunk.length}: ${error.message}`)
    } else {
      inserted += chunk.length
    }
  }

  return { inserted, errors }
}
