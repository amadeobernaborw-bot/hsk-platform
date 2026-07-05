import { createClient } from '@/lib/supabase/client'
import type { UserStats } from '@/types'

export async function getUserStats(userId: string): Promise<UserStats | null> {
  const supabase = createClient()
  const { data } = await supabase
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single()
  return data
}
