'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  getAllTranslationExercises,
  createTranslationExercise,
  updateTranslationExercise,
  deleteTranslationExercise,
  bulkInsertTranslationExercises,
  type TranslationPayload,
} from '@/services/translation-exercises'
import type { TranslationExercise } from '@/types'
import { AdminTable } from '@/components/admin/admin-table'
import { AdminCsvImport } from '@/components/admin/admin-csv-import'
import { DeleteDialog } from '@/components/admin/delete-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const translationFormSchema = z.object({
  source_text: z.string().min(1, 'Required'),
  target_text: z.string().min(1, 'Required'),
  direction: z.enum(['en_to_zh', 'zh_to_en']),
  hsk_level: z.coerce.number().int().min(1).max(3),
})
type TranslationFormValues = z.infer<typeof translationFormSchema>

const csvTranslationSchema = z.object({
  source_text: z.string().min(1),
  target_text: z.string().min(1),
  direction: z.enum(['en_to_zh', 'zh_to_en']),
  hsk_level: z.coerce.number().int().min(1).max(3),
}).transform((v) => ({ ...v, hsk_level: v.hsk_level as 1 | 2 | 3 }))

const DIRECTION_LABELS: Record<string, string> = {
  en_to_zh: 'EN → ZH',
  zh_to_en: 'ZH → EN',
}

export function TranslationAdmin() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<TranslationExercise | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TranslationExercise | null>(null)

  const { data: exercises = [], isLoading } = useQuery({
    queryKey: ['admin-translation'],
    queryFn: () => getAllTranslationExercises(),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-translation'] })

  const createMutation = useMutation({
    mutationFn: (values: TranslationFormValues) =>
      createTranslationExercise({ ...values, hsk_level: values.hsk_level as 1 | 2 | 3 }),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: TranslationFormValues }) =>
      updateTranslationExercise(id, { ...values, hsk_level: values.hsk_level as 1 | 2 | 3 }),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTranslationExercise(id),
    onSuccess: () => { invalidate(); setDeleteTarget(null) },
  })

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<TranslationFormValues>({
    resolver: zodResolver(translationFormSchema),
    defaultValues: { direction: 'en_to_zh', hsk_level: 1 },
  })

  function openCreate() {
    setEditTarget(null)
    reset({ source_text: '', target_text: '', direction: 'en_to_zh', hsk_level: 1 })
    setDialogOpen(true)
  }

  function openEdit(ex: TranslationExercise) {
    setEditTarget(ex)
    reset({
      source_text: ex.source_text,
      target_text: ex.target_text,
      direction: ex.direction,
      hsk_level: ex.hsk_level,
    })
    setDialogOpen(true)
  }

  function closeDialog() { setDialogOpen(false); setEditTarget(null) }

  async function onSubmit(values: TranslationFormValues) {
    if (editTarget) await updateMutation.mutateAsync({ id: editTarget.id, values })
    else await createMutation.mutateAsync(values)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Translation Exercises</h1>
          <p className="text-sm text-muted-foreground">{exercises.length} exercises</p>
        </div>
        <Button onClick={openCreate} size="sm">Add Exercise</Button>
      </div>

      <AdminCsvImport
        schema={csvTranslationSchema}
        onImport={(rows) => bulkInsertTranslationExercises(rows as TranslationPayload[])}
        onSuccess={invalidate}
        columnsHint="Columns: source_text, target_text, direction (en_to_zh | zh_to_en), hsk_level"
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <AdminTable
          rows={exercises}
          columns={[
            { header: 'Source', cell: (r) => <span className="font-medium">{r.source_text}</span> },
            {
              header: 'Target',
              cell: (r) => <span className="text-muted-foreground">{r.target_text}</span>,
            },
            {
              header: 'Direction',
              cell: (r) => <Badge variant="outline">{DIRECTION_LABELS[r.direction]}</Badge>,
            },
            { header: 'Level', cell: (r) => <Badge variant="secondary">HSK {r.hsk_level}</Badge> },
          ]}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyMessage="No translation exercises yet. Add one or import a CSV."
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog() }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Edit Exercise' : 'Add Exercise'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Direction *" error={errors.direction?.message}>
                <Select
                  defaultValue={editTarget?.direction ?? 'en_to_zh'}
                  onValueChange={(v) => setValue('direction', v as 'en_to_zh' | 'zh_to_en')}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en_to_zh">English → Chinese</SelectItem>
                    <SelectItem value="zh_to_en">Chinese → English</SelectItem>
                  </SelectContent>
                </Select>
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
            <Field label="Source Text *" error={errors.source_text?.message}>
              <Input {...register('source_text')} placeholder="I am a student." />
            </Field>
            <Field label="Target Text *" error={errors.target_text?.message}>
              <Input {...register('target_text')} placeholder="我是学生。" />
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
        label={deleteTarget?.source_text ?? ''}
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
