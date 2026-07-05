'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useUser } from '@/hooks/useUser'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getVocabularyForStudy } from '@/services/vocabulary'
import { recordFlashcardResult, recordQuickReview } from '@/services/progress'
import { FlashcardCard } from './flashcard-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { FlashcardRating, Vocabulary } from '@/types'
import { ArrowLeft, ArrowRight, CheckCircle, X } from '@phosphor-icons/react'

type Mode = 'quick' | 'learn'

export function FlashcardsClient() {
  const { user } = useUser()
  const { activeLevels } = useHskLevels()
  const [mode, setMode] = useState<Mode>('quick')
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [sessionDone, setSessionDone] = useState(false)

  const { data: words = [], isLoading, refetch } = useQuery({
    queryKey: ['flashcard-session', user?.id, activeLevels],
    queryFn: () => getVocabularyForStudy(user!.id, activeLevels, 20),
    enabled: !!user,
  })

  const current = words[index] as (Vocabulary & { mastery_score: number }) | undefined

  function next() {
    if (index + 1 >= words.length) {
      setSessionDone(true)
    } else {
      setIndex((i) => i + 1)
      setRevealed(false)
    }
  }

  async function handleQuick(learned: boolean) {
    if (!user || !current) return
    await recordQuickReview(user.id, current.id, learned)
    next()
  }

  async function handleLearnRating(rating: FlashcardRating) {
    if (!user || !current) return
    await recordFlashcardResult(user.id, current.id, rating)
    next()
  }

  function restart() {
    setIndex(0)
    setRevealed(false)
    setSessionDone(false)
    refetch()
  }

  if (isLoading) {
    return <LoadingState />
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">No vocabulary found for the selected HSK levels.</p>
        <p className="text-sm text-muted-foreground mt-1">Ask your administrator to add vocabulary first.</p>
      </div>
    )
  }

  if (sessionDone) {
    return (
      <div className="text-center py-16 space-y-4">
        <CheckCircle size={48} className="mx-auto text-green-500" />
        <h2 className="text-xl font-semibold">Session complete!</h2>
        <p className="text-muted-foreground">You reviewed {words.length} words.</p>
        <Button onClick={restart}>Study Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant={mode === 'quick' ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setMode('quick'); setIndex(0); setRevealed(false) }}
          >
            Quick
          </Button>
          <Button
            variant={mode === 'learn' ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setMode('learn'); setIndex(0); setRevealed(false) }}
          >
            Learn
          </Button>
        </div>
        <span className="text-sm text-muted-foreground">
          {index + 1} / {words.length}
        </span>
      </div>

      {current && (
        <>
          <FlashcardCard
            word={current}
            revealed={revealed}
            onReveal={() => setRevealed(true)}
          />

          {mode === 'quick' && (
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 max-w-[160px] border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:text-red-400"
                onClick={() => handleQuick(false)}
              >
                <X size={18} className="mr-1.5" />
                Not Learned
              </Button>
              <Button
                size="lg"
                className="flex-1 max-w-[160px] bg-green-600 hover:bg-green-700 text-white"
                onClick={() => handleQuick(true)}
              >
                <CheckCircle size={18} className="mr-1.5" />
                Learned
              </Button>
            </div>
          )}

          {mode === 'learn' && revealed && (
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => handleLearnRating('unknown')}
              >
                Unknown
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-yellow-200 text-yellow-700 hover:bg-yellow-50"
                onClick={() => handleLearnRating('recognized')}
              >
                Recognized
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={() => handleLearnRating('learned')}
              >
                Learned
              </Button>
            </div>
          )}

          {mode === 'learn' && !revealed && (
            <div className="flex justify-center">
              <Button onClick={() => setRevealed(true)} variant="outline" size="lg">
                Reveal Answer
              </Button>
            </div>
          )}
        </>
      )}

      <div className="w-full bg-secondary rounded-full h-1.5">
        <div
          className="bg-primary h-1.5 rounded-full transition-all"
          style={{ width: `${((index) / words.length) * 100}%` }}
        />
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex h-48 items-center justify-center">
      <p className="text-muted-foreground text-sm">Loading cards…</p>
    </div>
  )
}
