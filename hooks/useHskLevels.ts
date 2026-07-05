'use client'

import { useState, useEffect } from 'react'
import { getActiveLevels, saveActiveLevels } from '@/lib/hsk-levels'
import type { HskLevel } from '@/types'

export function useHskLevels() {
  const [activeLevels, setActiveLevels] = useState<HskLevel[]>([1])

  useEffect(() => {
    setActiveLevels(getActiveLevels())
  }, [])

  function toggleLevel(level: HskLevel) {
    setActiveLevels((prev) => {
      const next = prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level].sort() as HskLevel[]
      const valid = next.length > 0 ? next : prev
      saveActiveLevels(valid)
      return valid
    })
  }

  function setLevels(levels: HskLevel[]) {
    const valid = levels.length > 0 ? levels : activeLevels
    saveActiveLevels(valid)
    setActiveLevels(valid)
  }

  return { activeLevels, toggleLevel, setLevels }
}
