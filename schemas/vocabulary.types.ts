import type { HskLevel } from '@/types'

export interface VocabularyPayload {
  hanzi: string
  simplified: string
  traditional?: string
  pinyin: string
  translation: string
  hsk_level: HskLevel
  stroke_count?: number
  radical?: string
  components?: string[]
}
