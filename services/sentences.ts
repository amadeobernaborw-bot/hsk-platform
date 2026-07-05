import { createClient } from '@/lib/supabase/client'
import type { Sentence, HskLevel } from '@/types'

export interface SentencePayload {
  sentence: string
  tokens: string[]
  translation: string
  hsk_level: HskLevel
}

export async function getSentencesForStudy(levels: HskLevel[], limit = 10): Promise<Sentence[]> {
  const supabase = createClient()
  const { data } = await supabase
    .from('sentences')
    .select('*')
    .in('hsk_level', levels)
    .limit(limit)
  if (!data?.length) return []
  return [...data].sort(() => Math.random() - 0.5)
}

export async function getAllSentences(levels?: HskLevel[]): Promise<Sentence[]> {
  const supabase = createClient()
  let query = supabase.from('sentences').select('*').order('hsk_level')
  if (levels?.length) query = query.in('hsk_level', levels)
  const { data } = await query
  return data ?? []
}

export async function createSentence(payload: SentencePayload): Promise<Sentence> {
  const supabase = createClient()
  const { data, error } = await supabase.from('sentences').insert(payload).select().single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateSentence(id: string, payload: SentencePayload): Promise<Sentence> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('sentences')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteSentence(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('sentences').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function bulkInsertSentences(rows: SentencePayload[]): Promise<{ inserted: number; errors: string[] }> {
  const supabase = createClient()
  const errors: string[] = []
  let inserted = 0
  for (let i = 0; i < rows.length; i += 50) {
    const chunk = rows.slice(i, i + 50)
    const { error } = await supabase.from('sentences').insert(chunk)
    if (error) errors.push(`Rows ${i + 1}–${i + chunk.length}: ${error.message}`)
    else inserted += chunk.length
  }
  return { inserted, errors }
}
