import { createClient } from '@/lib/supabase/client'
import type { FlashcardRating } from '@/types'
import { getMasteryDelta } from '@/types'

type ExerciseType = 'writing' | 'translation' | 'sentence' | 'general'

export async function recordExerciseComplete(
  userId: string,
  type: ExerciseType = 'general'
): Promise<void> {
  const supabase = createClient()
  const { data: stats } = await supabase
    .from('user_stats')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (!stats) return

  const today = new Date().toISOString().slice(0, 10)
  const lastDate = stats.last_study_date
  const isNewDay = lastDate !== today
  const isConsecutive =
    lastDate === new Date(Date.now() - 86400000).toISOString().slice(0, 10)

  const newStreak = isNewDay ? (isConsecutive ? stats.current_streak + 1 : 1) : stats.current_streak
  const newLongest = Math.max(stats.longest_streak, newStreak)

  await supabase
    .from('user_stats')
    .update({
      exercises_completed: stats.exercises_completed + 1,
      writing_exercises_completed:
        stats.writing_exercises_completed + (type === 'writing' ? 1 : 0),
      translation_exercises_completed:
        stats.translation_exercises_completed + (type === 'translation' ? 1 : 0),
      sentence_exercises_completed:
        stats.sentence_exercises_completed + (type === 'sentence' ? 1 : 0),
      current_streak: newStreak,
      longest_streak: newLongest,
      study_days: isNewDay ? stats.study_days + 1 : stats.study_days,
      last_study_date: today,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
}

export async function recordFlashcardResult(
  userId: string,
  vocabularyId: string,
  rating: FlashcardRating
): Promise<void> {
  const supabase = createClient()
  const delta = getMasteryDelta(rating)
  const isCorrect = rating !== 'unknown'

  const { data: existing } = await supabase
    .from('user_vocabulary_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('vocabulary_id', vocabularyId)
    .single()

  if (existing) {
    const newScore = Math.max(0, Math.min(100, existing.mastery_score + delta))
    await supabase
      .from('user_vocabulary_progress')
      .update({
        mastery_score: newScore,
        attempts: existing.attempts + 1,
        correct_count: existing.correct_count + (isCorrect ? 1 : 0),
        incorrect_count: existing.incorrect_count + (isCorrect ? 0 : 1),
        last_reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
  } else {
    const initialScore = Math.max(0, Math.min(100, delta))
    await supabase.from('user_vocabulary_progress').insert({
      user_id: userId,
      vocabulary_id: vocabularyId,
      mastery_score: initialScore,
      attempts: 1,
      correct_count: isCorrect ? 1 : 0,
      incorrect_count: isCorrect ? 0 : 1,
      last_reviewed_at: new Date().toISOString(),
    })
  }

  // Update words_learned / words_mastered counts
  await updateWordCounts(userId)
  await recordExerciseComplete(userId, 'general')
}

export async function recordQuickReview(
  userId: string,
  vocabularyId: string,
  learned: boolean
): Promise<void> {
  return recordFlashcardResult(userId, vocabularyId, learned ? 'learned' : 'unknown')
}

async function updateWordCounts(userId: string): Promise<void> {
  const supabase = createClient()
  const { data: progress } = await supabase
    .from('user_vocabulary_progress')
    .select('mastery_score')
    .eq('user_id', userId)

  if (!progress) return

  const learned = progress.filter((p) => p.mastery_score > 20).length
  const mastered = progress.filter((p) => p.mastery_score > 80).length

  await supabase
    .from('user_stats')
    .update({ words_learned: learned, words_mastered: mastered })
    .eq('user_id', userId)
}
