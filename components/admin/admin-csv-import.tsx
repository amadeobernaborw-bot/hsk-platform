'use client'

import { useState, useRef } from 'react'
import { parseCsv } from '@/lib/csv'
import { Button } from '@/components/ui/button'
import { UploadSimple, CheckCircle, Warning } from '@phosphor-icons/react'
import { z } from 'zod'

interface AdminCsvImportProps<T> {
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
  onImport: (rows: T[]) => Promise<{ inserted: number; errors: string[] }>
  onSuccess: () => void
  columnsHint: string
}

export function AdminCsvImport<T>({
  schema,
  onImport,
  onSuccess,
  columnsHint,
}: AdminCsvImportProps<T>) {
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
    const valid: T[] = []
    const errors: string[] = []

    for (let i = 0; i < rows.length; i++) {
      const parsed = schema.safeParse(rows[i])
      if (parsed.success) {
        valid.push(parsed.data)
      } else {
        errors.push(`Row ${i + 2}: ${parsed.error.issues.map((e) => e.message).join(', ')}`)
      }
    }

    if (errors.length > 0 && valid.length === 0) {
      setResult({ inserted: 0, errors })
      setStatus('error')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    const res = await onImport(valid)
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
        <span className="text-xs text-muted-foreground">{columnsHint}</span>
        <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
      </div>
      {result && (
        <div className="rounded-md border p-3 text-sm space-y-1">
          {result.inserted > 0 && (
            <p className="flex items-center gap-1.5 text-green-700 dark:text-green-400">
              <CheckCircle size={14} /> {result.inserted} rows imported successfully.
            </p>
          )}
          {result.errors.map((e, i) => (
            <p key={i} className="flex items-start gap-1.5 text-destructive">
              <Warning size={14} className="mt-0.5 shrink-0" /> {e}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
