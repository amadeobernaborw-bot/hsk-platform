export type HskLevel = 1 | 2 | 3

export type MasteryLevel = 'new' | 'learning' | 'familiar' | 'mastered'

export type FlashcardRating = 'unknown' | 'recognized' | 'learned'

export type TranslationDirection = 'en_to_zh' | 'zh_to_en'

export interface Vocabulary {
  id: string
  hanzi: string
  simplified: string
  traditional: string | null
  pinyin: string
  translation: string
  hsk_level: HskLevel
  stroke_count: number | null
  radical: string | null
  components: string[] | null
  created_at: string
  updated_at: string
}

export interface GrammarLesson {
  id: string
  title: string
  explanation: string
  examples: GrammarExample[]
  exercises: GrammarExercise[] | null
  hsk_level: HskLevel
  order_index: number
  created_at: string
  updated_at: string
}

export interface GrammarExample {
  chinese: string
  pinyin: string
  english: string
}

export interface GrammarExercise {
  prompt: string
  answer: string
}

export interface Sentence {
  id: string
  sentence: string
  tokens: string[]
  translation: string
  hsk_level: HskLevel
  created_at: string
  updated_at: string
}

export interface TranslationExercise {
  id: string
  source_text: string
  target_text: string
  direction: TranslationDirection
  hsk_level: HskLevel
  created_at: string
  updated_at: string
}

export interface UserVocabularyProgress {
  id: string
  user_id: string
  vocabulary_id: string
  mastery_score: number
  attempts: number
  correct_count: number
  incorrect_count: number
  last_reviewed_at: string | null
  created_at: string
  updated_at: string
}

export interface UserStats {
  id: string
  user_id: string
  study_days: number
  current_streak: number
  longest_streak: number
  words_learned: number
  words_mastered: number
  exercises_completed: number
  translation_exercises_completed: number
  writing_exercises_completed: number
  sentence_exercises_completed: number
  last_study_date: string | null
  created_at: string
  updated_at: string
}

export function getMasteryLevel(score: number): MasteryLevel {
  if (score <= 20) return 'new'
  if (score <= 50) return 'learning'
  if (score <= 80) return 'familiar'
  return 'mastered'
}

export function getMasteryDelta(rating: FlashcardRating): number {
  switch (rating) {
    case 'unknown': return -10
    case 'recognized': return 5
    case 'learned': return 10
  }
}
