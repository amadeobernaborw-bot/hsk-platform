'use client'

import { useState, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useUser } from '@/hooks/useUser'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getTranslationExercises } from '@/services/translation-exercises'
import { recordExerciseComplete } from '@/services/progress'
import { answersMatch } from '@/lib/normalize'
import { Button } from '@/components/ui/button'
import { CheckCircle, X, ArrowsLeftRight } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import type { TranslationExercise, TranslationDirection } from '@/types'

export function TranslationClient() {
  const { user } = useUser()
  const { activeLevels } = useHskLevels()
  const [direction, setDirection] = useState<TranslationDirection>('en_to_zh')
  const [index, setIndex] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [sessionDone, setSessionDone] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { data: exercises = [], isLoading, refetch } = useQuery({
    queryKey: ['translation-session', user?.id, activeLevels, direction],
    queryFn: () => getTranslationExercises(activeLevels, direction, 10),
    enabled: !!user,
  })

  const current: TranslationExercise | undefined = exercises[index]

  async function submit() {
    if (!current || !inputValue.trim()) return
    const correct = answersMatch(inputValue, current.target_text)
    setIsCorrect(correct)
    setSubmitted(true)
    if (user) await recordExerciseComplete(user.id, 'translation')
  }

  function next() {
    if (index + 1 >= exercises.length) {
      setSessionDone(true)
    } else {
      setIndex((i) => i + 1)
      setInputValue('')
      setSubmitted(false)
      setIsCorrect(false)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }

  function switchDirection() {
    setDirection((d) => d === 'en_to_zh' ? 'zh_to_en' : 'en_to_zh')
    setIndex(0)
    setInputValue('')
    setSubmitted(false)
    setIsCorrect(false)
    setSessionDone(false)
  }

  function restart() {
    setIndex(0)
    setInputValue('')
    setSubmitted(false)
    setIsCorrect(false)
    setSessionDone(false)
    refetch()
  }

  if (isLoading) {
    return <div className="flex h-48 items-center justify-center"><p className="text-sm text-muted-foreground">Loading…</p></div>
  }

  if (exercises.length === 0) {
    return (
      <div className="text-center py-16 space-y-2">
        <p className="text-muted-foreground">No translation exercises found for the selected levels and direction.</p>
        <Button variant="outline" size="sm" onClick={switchDirection}>
          Try {direction === 'en_to_zh' ? 'Chinese → English' : 'English → Chinese'}
        </Button>
      </div>
    )
  }

  if (sessionDone) {
    return (
      <div className="text-center py-16 space-y-4">
        <CheckCircle size={48} className="mx-auto text-green-500" />
        <h2 className="text-xl font-semibold">Session complete!</h2>
        <p className="text-muted-foreground">You completed {exercises.length} translations.</p>
        <div className="flex gap-2 justify-center">
          <Button onClick={restart}>Practice Again</Button>
          <Button variant="outline" onClick={switchDirection}>
            Switch Direction
          </Button>
        </div>
      </div>
    )
  }

  const directionLabel = direction === 'en_to_zh' ? 'English → Chinese' : 'Chinese → English'
  const answerLabel = direction === 'en_to_zh' ? 'Your Chinese translation' : 'Your English translation'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{directionLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={switchDirection}>
            <ArrowsLeftRight size={14} className="mr-1.5" />
            Switch
          </Button>
          <span className="text-sm text-muted-foreground">{index + 1} / {exercises.length}</span>
        </div>
      </div>

      {current && (
        <>
          <div className="rounded-xl border bg-card p-5 space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Translate</p>
            <p className="text-xl font-medium">{current.source_text}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">{answerLabel}</label>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !submitted) {
                  e.preventDefault()
                  submit()
                }
              }}
              disabled={submitted}
              rows={3}
              placeholder="Type your answer…"
              className={cn(
                'w-full rounded-xl border bg-background px-4 py-3 text-base outline-none transition-colors resize-none',
                'focus:ring-2 focus:ring-ring focus:border-transparent',
                submitted && isCorrect && 'border-green-400 bg-green-50 dark:bg-green-950/20',
                submitted && !isCorrect && 'border-red-400 bg-red-50 dark:bg-red-950/20'
              )}
            />
          </div>

          {submitted ? (
            <div className="space-y-3">
              <div className={cn(
                'rounded-xl p-4 text-sm',
                isCorrect
                  ? 'bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-300'
                  : 'bg-red-50 dark:bg-red-950/30'
              )}>
                {isCorrect ? (
                  <p className="flex items-center gap-2 font-medium">
                    <CheckCircle size={16} /> Correct!
                  </p>
                ) : (
                  <div className="space-y-1">
                    <p className="flex items-center gap-2 font-medium text-red-700 dark:text-red-400">
                      <X size={16} /> Incorrect
                    </p>
                    <p className="text-muted-foreground">
                      Expected: <span className="font-medium text-foreground">{current.target_text}</span>
                    </p>
                  </div>
                )}
              </div>
              <Button className="w-full" onClick={next}>
                Next Exercise
              </Button>
            </div>
          ) : (
            <Button className="w-full" onClick={submit} disabled={!inputValue.trim()}>
              Submit
            </Button>
          )}
        </>
      )}

      <div className="w-full bg-secondary rounded-full h-1.5">
        <div
          className="bg-primary h-1.5 rounded-full transition-all"
          style={{ width: `${(index / exercises.length) * 100}%` }}
        />
      </div>
    </div>
  )
}
