'use client'

import { useHskLevels } from '@/hooks/useHskLevels'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { HskLevel } from '@/types'

const LEVELS: HskLevel[] = [1, 2, 3]

export function HskLevelSelector() {
  const { activeLevels, toggleLevel } = useHskLevels()

  return (
    <div className="flex items-center gap-1">
      {LEVELS.map((level) => (
        <button
          key={level}
          onClick={() => toggleLevel(level)}
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
            activeLevels.includes(level)
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          )}
        >
          HSK{level}
        </button>
      ))}
    </div>
  )
}
