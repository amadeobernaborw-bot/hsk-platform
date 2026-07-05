'use client'

import { useState } from 'react'
import type { Vocabulary } from '@/types'
import { cn } from '@/lib/utils'

interface FlashcardCardProps {
  word: Vocabulary
  revealed: boolean
  onReveal: () => void
}

export function FlashcardCard({ word, revealed, onReveal }: FlashcardCardProps) {
  return (
    <div
      className={cn(
        'relative w-full rounded-2xl border bg-card shadow-sm transition-all duration-200 select-none',
        !revealed && 'cursor-pointer hover:border-primary/40 hover:shadow-md'
      )}
      style={{ minHeight: 260 }}
      onClick={!revealed ? onReveal : undefined}
    >
      <div className="flex flex-col items-center justify-center p-8 h-full min-h-[260px]">
        <p className="text-6xl font-medium tracking-wide">{word.hanzi}</p>

        {revealed && (
          <div className="mt-6 text-center space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <p className="text-lg text-muted-foreground">{word.pinyin}</p>
            <p className="text-xl font-medium">{word.translation}</p>
            {word.radical && (
              <p className="text-sm text-muted-foreground">
                Radical: <span className="font-medium">{word.radical}</span>
                {word.stroke_count && <span className="ml-2">· {word.stroke_count} strokes</span>}
              </p>
            )}
            {word.components && word.components.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Components: <span className="font-medium">{word.components.join(' + ')}</span>
              </p>
            )}
          </div>
        )}

        {!revealed && (
          <p className="mt-6 text-sm text-muted-foreground">Tap to reveal</p>
        )}
      </div>
    </div>
  )
}
