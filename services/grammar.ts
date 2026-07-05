import { createClient } from '@/lib/supabase/client'
import type { GrammarLesson, HskLevel } from '@/types'

export interface GrammarPayload {
  title: string
  explanation: string
  examples: GrammarLesson['examples']
  exercises?: GrammarLesson['exercises']
  hsk_level: HskLevel
  order_index?: number
}

export async function getGrammarLessons(levels?: HskLevel[]): Promise<GrammarLesson[]> {
  const supabase = createClient()
  let query = supabase
    .from('grammar_lessons')
    .select('*')
    .order('hsk_level')
    .order('order_index')
  if (levels?.length) query = query.in('hsk_level', levels)
  const { data } = await query
  return data ?? []
}

export async function getGrammarLesson(id: string): Promise<GrammarLesson | null> {
  const supabase = createClient()
  const { data } = await supabase
    .from('grammar_lessons')
    .select('*')
    .eq('id', id)
    .single()
  return data
}

export async function createGrammarLesson(payload: GrammarPayload): Promise<GrammarLesson> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('grammar_lessons')
    .insert(payload)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateGrammarLesson(id: string, payload: GrammarPayload): Promise<GrammarLesson> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('grammar_lessons')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteGrammarLesson(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('grammar_lessons').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function bulkInsertGrammarLessons(rows: GrammarPayload[]): Promise<{ inserted: number; errors: string[] }> {
  const supabase = createClient()
  const errors: string[] = []
  let inserted = 0
  for (let i = 0; i < rows.length; i += 50) {
    const chunk = rows.slice(i, i + 50)
    const { error } = await supabase.from('grammar_lessons').insert(chunk)
    if (error) errors.push(`Rows ${i + 1}–${i + chunk.length}: ${error.message}`)
    else inserted += chunk.length
  }
  return { inserted, errors }
}
