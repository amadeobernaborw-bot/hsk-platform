'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useUser } from '@/hooks/useUser'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getSentencesForStudy } from '@/services/sentences'
import { recordExerciseComplete } from '@/services/progress'
import { Button } from '@/components/ui/button'
import { CheckCircle, X } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import type { Sentence } from '@/types'

type TokenSlot = { token: string; sourceIndex: number }

export function SentenceBuilderClient() {
  const { user } = useUser()
  const { activeLevels } = useHskLevels()
  const [index, setIndex] = useState(0)
  const [shuffled, setShuffled] = useState<string[]>([])
  const [answer, setAnswer] = useState<TokenSlot[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [sessionDone, setSessionDone] = useState(false)

  const { data: sentences = [], isLoading, refetch } = useQuery({
    queryKey: ['sentence-session', user?.id, activeLevels],
    queryFn: () => getSentencesForStudy(activeLevels, 10),
    enabled: !!user,
  })

  const current: Sentence | undefined = sentences[index]

  useEffect(() => {
    if (current) {
      setShuffled(shuffle([...current.tokens]))
      setAnswer([])
      setSubmitted(false)
      setIsCorrect(false)
    }
  }, [current])

  function pickToken(token: string, i: number) {
    if (submitted) return
    setAnswer((prev) => [...prev, { token, sourceIndex: i }])
    setShuffled((prev) => prev.map((t, idx) => (idx === i ? '' : t)))
  }

  function removeToken(answerIndex: number) {
    if (submitted) return
    const slot = answer[answerIndex]
    setShuffled((prev) => {
      const next = [...prev]
      next[slot.sourceIndex] = slot.token
      return next
    })
    setAnswer((prev) => prev.filter((_, i) => i !== answerIndex))
  }

  async function submit() {
    if (!current || answer.length === 0) return
    const userAnswer = answer.map((s) => s.token).join('')
    const correct = current.sentence.replace(/\s/g, '') === userAnswer.replace(/\s/g, '')
    setIsCorrect(correct)
    setSubmitted(true)
    if (user) await recordExerciseComplete(user.id, 'sentence')
  }

  async function next() {
    if (index + 1 >= sentences.length) {
      setSessionDone(true)
    } else {
      setIndex((i) => i + 1)
    }
  }

  function restart() {
    setIndex(0)
    setSessionDone(false)
    refetch()
  }

  if (isLoading) {
    return <div className="flex h-48 items-center justify-center"><p className="text-sm text-muted-foreground">Loading…</p></div>
  }

  if (sentences.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">No sentence exercises found for the selected HSK levels.</p>
      </div>
    )
  }

  if (sessionDone) {
    return (
      <div className="text-center py-16 space-y-4">
        <CheckCircle size={48} className="mx-auto text-green-500" />
        <h2 className="text-xl font-semibold">Session complete!</h2>
        <p className="text-muted-foreground">You completed {sentences.length} sentences.</p>
        <Button onClick={restart}>Practice Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Sentence {index + 1} of {sentences.length}</span>
        <span className="font-medium">{current && `HSK ${current.hsk_level}`}</span>
      </div>

      {current && (
        <>
          <div className="rounded-xl border bg-card p-5 space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Translate to Chinese</p>
            <p className="text-lg font-medium">{current.translation}</p>
          </div>

          {/* Answer area */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Your answer</p>
            <div className={cn(
              'min-h-16 rounded-xl border-2 p-3 flex flex-wrap gap-2 transition-colors',
              submitted
                ? isCorrect
                  ? 'border-green-400 bg-green-50 dark:bg-green-950/20'
                  : 'border-red-400 bg-red-50 dark:bg-red-950/20'
                : 'border-dashed border-muted-foreground/30'
            )}>
              {answer.map((slot, i) => (
                <button
                  key={i}
                  onClick={() => removeToken(i)}
                  disabled={submitted}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-base font-medium transition-colors',
                    submitted
                      ? 'cursor-default border-transparent'
                      : 'border-primary/30 bg-primary/5 hover:bg-red-50 hover:border-red-300 hover:text-red-600'
                  )}
                >
                  {slot.token}
                </button>
              ))}
              {answer.length === 0 && (
                <span className="text-sm text-muted-foreground self-center">
                  Select tokens below to build the sentence
                </span>
              )}
            </div>
          </div>

          {/* Token bank */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">Available tokens</p>
            <div className="flex flex-wrap gap-2">
              {shuffled.map((token, i) =>
                token ? (
                  <button
                    key={i}
                    onClick={() => pickToken(token, i)}
                    disabled={submitted}
                    className="rounded-lg border border-border bg-card px-3 py-1.5 text-base font-medium hover:border-primary/50 hover:bg-primary/5 transition-colors disabled:opacity-40 disabled:cursor-default"
                  >
                    {token}
                  </button>
                ) : null
              )}
            </div>
          </div>

          {submitted ? (
            <div className="space-y-3">
              <div className={cn(
                'rounded-xl p-4 text-sm',
                isCorrect ? 'bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-300' : 'bg-red-50 dark:bg-red-950/30'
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
                      Correct answer: <span className="font-medium text-foreground">{current.sentence}</span>
                    </p>
                  </div>
                )}
              </div>
              <Button className="w-full" onClick={next}>
                Next Sentence
              </Button>
            </div>
          ) : (
            <Button
              className="w-full"
              onClick={submit}
              disabled={answer.length === 0}
            >
              Check Answer
            </Button>
          )}
        </>
      )}

      <div className="w-full bg-secondary rounded-full h-1.5">
        <div
          className="bg-primary h-1.5 rounded-full transition-all"
          style={{ width: `${(index / sentences.length) * 100}%` }}
        />
      </div>
    </div>
  )
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
