'use client'

import { useState, useRef } from 'react'
import { parseCsv } from '@/lib/csv'
import { csvVocabularyRowSchema } from '@/schemas/vocabulary'
import { bulkInsertVocabulary } from '@/services/vocabulary'
import type { VocabularyPayload } from '@/schemas/vocabulary.types'
import { Button } from '@/components/ui/button'
import { UploadSimple, CheckCircle, Warning } from '@phosphor-icons/react'

interface CsvImportProps {
  onSuccess: () => void
}

export function VocabularyCsvImport({ onSuccess }: CsvImportProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<{ inserted: number; errors: string[] } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setStatus('loading')
    setResult(null)

    const text = await file.text()
    const rows = parseCsv(text)

    const valid: VocabularyPayload[] = []
    const errors: string[] = []

    for (let i = 0; i < rows.length; i++) {
      const parsed = csvVocabularyRowSchema.safeParse(rows[i])
      if (parsed.success) {
        valid.push({ ...parsed.data, hsk_level: parsed.data.hsk_level as 1 | 2 | 3 })
      } else {
        errors.push(`Row ${i + 2}: ${parsed.error.issues.map((e) => e.message).join(', ')}`)
      }
    }

    if (errors.length > 0 && valid.length === 0) {
      setResult({ inserted: 0, errors })
      setStatus('error')
      return
    }

    const res = await bulkInsertVocabulary(valid)
    setResult({ inserted: res.inserted, errors: [...errors, ...res.errors] })
    setStatus(res.errors.length === 0 && errors.length === 0 ? 'done' : 'error')

    if (res.inserted > 0) onSuccess()
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={status === 'loading'}
        >
          <UploadSimple size={15} className="mr-1.5" />
          {status === 'loading' ? 'Importing…' : 'Import CSV'}
        </Button>
        <span className="text-xs text-muted-foreground">
          Columns: hanzi, simplified, traditional, pinyin, translation, hsk_level, stroke_count, radical, components
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleFile}
        />
      </div>

      {result && (
        <div className="rounded-md border p-3 text-sm space-y-1">
          {result.inserted > 0 && (
            <p className="flex items-center gap-1.5 text-green-700 dark:text-green-400">
              <CheckCircle size={14} />
              {result.inserted} words imported successfully.
            </p>
          )}
          {result.errors.map((e, i) => (
            <p key={i} className="flex items-start gap-1.5 text-destructive">
              <Warning size={14} className="mt-0.5 shrink-0" />
              {e}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
