import type { HskLevel } from '@/types'

const STORAGE_KEY = 'hsk_active_levels'

export function getActiveLevels(): HskLevel[] {
  if (typeof window === 'undefined') return [1]
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return [1]
  try {
    const parsed = JSON.parse(stored)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
    return [1]
  } catch {
    return [1]
  }
}

export function saveActiveLevels(levels: HskLevel[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(levels))
}
