'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useUser } from '@/hooks/useUser'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getVocabularyForStudy } from '@/services/vocabulary'
import { recordExerciseComplete } from '@/services/progress'
import { WritingCanvas } from './writing-canvas'
import { Button } from '@/components/ui/button'
import { CheckCircle } from '@phosphor-icons/react'
import type { Vocabulary } from '@/types'

export function WritingClient() {
  const { user } = useUser()
  const { activeLevels } = useHskLevels()
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [sessionDone, setSessionDone] = useState(false)

  const { data: words = [], isLoading, refetch } = useQuery({
    queryKey: ['writing-session', user?.id, activeLevels],
    queryFn: () => getVocabularyForStudy(user!.id, activeLevels, 10),
    enabled: !!user,
  })

  const current = words[index] as (Vocabulary & { mastery_score: number }) | undefined

  async function handleNext() {
    if (user && current) {
      await recordExerciseComplete(user.id, 'writing')
    }
    if (index + 1 >= words.length) {
      setSessionDone(true)
    } else {
      setIndex((i) => i + 1)
      setRevealed(false)
    }
  }

  function restart() {
    setIndex(0)
    setRevealed(false)
    setSessionDone(false)
    refetch()
  }

  if (isLoading) {
    return <div className="flex h-48 items-center justify-center"><p className="text-sm text-muted-foreground">Loading…</p></div>
  }

  if (words.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">No vocabulary found for the selected HSK levels.</p>
      </div>
    )
  }

  if (sessionDone) {
    return (
      <div className="text-center py-16 space-y-4">
        <CheckCircle size={48} className="mx-auto text-green-500" />
        <h2 className="text-xl font-semibold">Session complete!</h2>
        <p className="text-muted-foreground">You practiced {words.length} characters.</p>
        <Button onClick={restart}>Practice Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-sm mx-auto">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Character {index + 1} of {words.length}</span>
        <span className="font-medium">{current?.hsk_level && `HSK ${current.hsk_level}`}</span>
      </div>

      {current && (
        <>
          <div className="text-center space-y-1">
            <p className="text-2xl font-medium">{current.translation}</p>
            {current.pinyin && revealed && (
              <p className="text-muted-foreground">{current.pinyin}</p>
            )}
          </div>

          <WritingCanvas disabled={revealed} />

          {revealed ? (
            <div className="space-y-3">
              <div className="rounded-xl border bg-card p-6 text-center">
                <p className="text-7xl font-medium">{current.hanzi}</p>
                {current.radical && (
                  <p className="text-sm text-muted-foreground mt-3">
                    Radical: <span className="font-medium">{current.radical}</span>
                    {current.stroke_count && <span className="ml-2">· {current.stroke_count} strokes</span>}
                  </p>
                )}
                {current.components && current.components.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Components: <span className="font-medium">{current.components.join(' + ')}</span>
                  </p>
                )}
              </div>
              <Button className="w-full" onClick={handleNext}>
                Next Character
              </Button>
            </div>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => setRevealed(true)}>
              Show Character
            </Button>
          )}
        </>
      )}

      <div className="w-full bg-secondary rounded-full h-1.5">
        <div
          className="bg-primary h-1.5 rounded-full transition-all"
          style={{ width: `${(index / words.length) * 100}%` }}
        />
      </div>
    </div>
  )
}
