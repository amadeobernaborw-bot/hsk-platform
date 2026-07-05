'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getGrammarLessons } from '@/services/grammar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { GrammarLesson } from '@/types'
import { CaretRight } from '@phosphor-icons/react'

export function GrammarClient() {
  const { activeLevels } = useHskLevels()
  const [selected, setSelected] = useState<GrammarLesson | null>(null)

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ['grammar-lessons', activeLevels],
    queryFn: () => getGrammarLessons(activeLevels),
  })

  if (isLoading) {
    return <div className="flex h-48 items-center justify-center"><p className="text-sm text-muted-foreground">Loading…</p></div>
  }

  if (lessons.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">No grammar lessons found for the selected HSK levels.</p>
      </div>
    )
  }

  if (selected) {
    return <LessonView lesson={selected} onBack={() => setSelected(null)} />
  }

  return (
    <div className="space-y-2">
      {lessons.map((lesson) => (
        <button
          key={lesson.id}
          onClick={() => setSelected(lesson)}
          className="w-full text-left rounded-xl border bg-card p-4 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <p className="font-medium">{lesson.title}</p>
            <p className="text-sm text-muted-foreground line-clamp-1">{lesson.explanation}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary">HSK {lesson.hsk_level}</Badge>
            <CaretRight size={14} className="text-muted-foreground" />
          </div>
        </button>
      ))}
    </div>
  )
}

function LessonView({ lesson, onBack }: { lesson: GrammarLesson; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back
        </button>
        <Badge variant="secondary">HSK {lesson.hsk_level}</Badge>
      </div>

      <div>
        <h2 className="text-xl font-semibold">{lesson.title}</h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">{lesson.explanation}</p>
      </div>

      {lesson.examples.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Examples</h3>
          {lesson.examples.map((ex, i) => (
            <div key={i} className="rounded-xl border bg-card p-4 space-y-1">
              <p className="text-lg font-medium">{ex.chinese}</p>
              <p className="text-sm text-muted-foreground">{ex.pinyin}</p>
              <p className="text-sm">{ex.english}</p>
            </div>
          ))}
        </div>
      )}

      {lesson.exercises && lesson.exercises.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Practice</h3>
          {lesson.exercises.map((ex, i) => (
            <ExerciseCard key={i} prompt={ex.prompt} answer={ex.answer} />
          ))}
        </div>
      )}
    </div>
  )
}

function ExerciseCard({ prompt, answer }: { prompt: string; answer: string }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <p className="font-medium">{prompt}</p>
      {revealed ? (
        <p className="text-sm text-muted-foreground border-t pt-2">{answer}</p>
      ) : (
        <button
          onClick={() => setRevealed(true)}
          className="text-sm text-primary hover:underline"
        >
          Show answer
        </button>
      )}
    </div>
  )
}
