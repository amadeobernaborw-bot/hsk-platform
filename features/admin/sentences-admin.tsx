'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  getAllSentences,
  createSentence,
  updateSentence,
  deleteSentence,
  bulkInsertSentences,
  type SentencePayload,
} from '@/services/sentences'
import type { Sentence } from '@/types'
import { AdminTable } from '@/components/admin/admin-table'
import { AdminCsvImport } from '@/components/admin/admin-csv-import'
import { DeleteDialog } from '@/components/admin/delete-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const sentenceFormSchema = z.object({
  sentence: z.string().min(1, 'Required'),
  tokens: z.string().min(1, 'Required — comma-separated'),
  translation: z.string().min(1, 'Required'),
  hsk_level: z.coerce.number().int().min(1).max(3),
})
type SentenceFormValues = z.infer<typeof sentenceFormSchema>

const csvSentenceSchema = z.object({
  sentence: z.string().min(1),
  tokens: z.string().min(1).transform((v) => v.split(',').map((s) => s.trim())),
  translation: z.string().min(1),
  hsk_level: z.coerce.number().int().min(1).max(3),
}).transform((v) => ({ ...v, hsk_level: v.hsk_level as 1 | 2 | 3 }))

function toPayload(values: SentenceFormValues): SentencePayload {
  return {
    sentence: values.sentence,
    tokens: values.tokens.split(',').map((s) => s.trim()).filter(Boolean),
    translation: values.translation,
    hsk_level: values.hsk_level as 1 | 2 | 3,
  }
}

export function SentencesAdmin() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Sentence | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Sentence | null>(null)

  const { data: sentences = [], isLoading } = useQuery({
    queryKey: ['admin-sentences'],
    queryFn: () => getAllSentences(),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-sentences'] })

  const createMutation = useMutation({
    mutationFn: (values: SentenceFormValues) => createSentence(toPayload(values)),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: SentenceFormValues }) =>
      updateSentence(id, toPayload(values)),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSentence(id),
    onSuccess: () => { invalidate(); setDeleteTarget(null) },
  })

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<SentenceFormValues>({
    resolver: zodResolver(sentenceFormSchema),
  })

  function openCreate() {
    setEditTarget(null)
    reset({ sentence: '', tokens: '', translation: '', hsk_level: 1 })
    setDialogOpen(true)
  }

  function openEdit(s: Sentence) {
    setEditTarget(s)
    reset({
      sentence: s.sentence,
      tokens: s.tokens.join(', '),
      translation: s.translation,
      hsk_level: s.hsk_level,
    })
    setDialogOpen(true)
  }

  function closeDialog() { setDialogOpen(false); setEditTarget(null) }

  async function onSubmit(values: SentenceFormValues) {
    if (editTarget) await updateMutation.mutateAsync({ id: editTarget.id, values })
    else await createMutation.mutateAsync(values)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Sentence Builder</h1>
          <p className="text-sm text-muted-foreground">{sentences.length} sentences</p>
        </div>
        <Button onClick={openCreate} size="sm">Add Sentence</Button>
      </div>

      <AdminCsvImport
        schema={csvSentenceSchema}
        onImport={(rows) => bulkInsertSentences(rows as SentencePayload[])}
        onSuccess={invalidate}
        columnsHint="Columns: sentence, tokens (comma-separated), translation, hsk_level"
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <AdminTable
          rows={sentences}
          columns={[
            { header: 'Sentence', cell: (r) => <span className="font-medium text-lg">{r.sentence}</span> },
            {
              header: 'Translation',
              cell: (r) => <span className="text-muted-foreground">{r.translation}</span>,
            },
            { header: 'Tokens', cell: (r) => r.tokens.length },
            { header: 'Level', cell: (r) => <Badge variant="secondary">HSK {r.hsk_level}</Badge> },
          ]}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyMessage="No sentences yet. Add one or import a CSV."
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog() }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Edit Sentence' : 'Add Sentence'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Sentence *" error={errors.sentence?.message}>
                <Input {...register('sentence')} placeholder="我是学生。" />
              </Field>
              <Field label="HSK Level *" error={errors.hsk_level?.message}>
                <Select
                  defaultValue={String(editTarget?.hsk_level ?? 1)}
                  onValueChange={(v) => setValue('hsk_level', Number(v))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">HSK 1</SelectItem>
                    <SelectItem value="2">HSK 2</SelectItem>
                    <SelectItem value="3">HSK 3</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field label="Tokens * (comma-separated)" error={errors.tokens?.message}>
              <Input {...register('tokens')} placeholder="我, 是, 学生, 。" />
            </Field>
            <Field label="Translation *" error={errors.translation?.message}>
              <Input {...register('translation')} placeholder="I am a student." />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={closeDialog} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={!!deleteTarget}
        label={deleteTarget?.sentence ?? ''}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
