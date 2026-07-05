'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  getGrammarLessons,
  createGrammarLesson,
  updateGrammarLesson,
  deleteGrammarLesson,
  bulkInsertGrammarLessons,
  type GrammarPayload,
} from '@/services/grammar'
import type { GrammarLesson } from '@/types'
import { AdminTable } from '@/components/admin/admin-table'
import { AdminCsvImport } from '@/components/admin/admin-csv-import'
import { DeleteDialog } from '@/components/admin/delete-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

const grammarFormSchema = z.object({
  title: z.string().min(1, 'Required'),
  explanation: z.string().min(1, 'Required'),
  hsk_level: z.coerce.number().int().min(1).max(3),
  examples: z.string().min(1, 'Required — JSON array'),
  exercises: z.string().optional(),
})
type GrammarFormValues = z.infer<typeof grammarFormSchema>

const csvGrammarSchema = z.object({
  title: z.string().min(1),
  explanation: z.string().min(1),
  hsk_level: z.coerce.number().int().min(1).max(3),
  examples: z.string().transform((v) => JSON.parse(v)),
  exercises: z.string().optional().transform((v) => v ? JSON.parse(v) : []),
}).transform((v) => ({ ...v, hsk_level: v.hsk_level as 1 | 2 | 3 }))

function toPayload(values: GrammarFormValues): GrammarPayload {
  return {
    title: values.title,
    explanation: values.explanation,
    hsk_level: values.hsk_level as 1 | 2 | 3,
    examples: JSON.parse(values.examples),
    exercises: values.exercises ? JSON.parse(values.exercises) : [],
  }
}

export function GrammarAdmin() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<GrammarLesson | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<GrammarLesson | null>(null)

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ['admin-grammar'],
    queryFn: () => getGrammarLessons(),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-grammar'] })

  const createMutation = useMutation({
    mutationFn: (values: GrammarFormValues) => createGrammarLesson(toPayload(values)),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: GrammarFormValues }) =>
      updateGrammarLesson(id, toPayload(values)),
    onSuccess: () => { invalidate(); closeDialog() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteGrammarLesson(id),
    onSuccess: () => { invalidate(); setDeleteTarget(null) },
  })

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<GrammarFormValues>({
    resolver: zodResolver(grammarFormSchema),
  })

  function openCreate() {
    setEditTarget(null)
    reset({ title: '', explanation: '', hsk_level: 1, examples: '[]', exercises: '[]' })
    setDialogOpen(true)
  }

  function openEdit(lesson: GrammarLesson) {
    setEditTarget(lesson)
    reset({
      title: lesson.title,
      explanation: lesson.explanation,
      hsk_level: lesson.hsk_level,
      examples: JSON.stringify(lesson.examples, null, 2),
      exercises: JSON.stringify(lesson.exercises ?? [], null, 2),
    })
    setDialogOpen(true)
  }

  function closeDialog() { setDialogOpen(false); setEditTarget(null) }

  async function onSubmit(values: GrammarFormValues) {
    if (editTarget) await updateMutation.mutateAsync({ id: editTarget.id, values })
    else await createMutation.mutateAsync(values)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Grammar Lessons</h1>
          <p className="text-sm text-muted-foreground">{lessons.length} lessons</p>
        </div>
        <Button onClick={openCreate} size="sm">Add Lesson</Button>
      </div>

      <AdminCsvImport
        schema={csvGrammarSchema}
        onImport={(rows) => bulkInsertGrammarLessons(rows as GrammarPayload[])}
        onSuccess={invalidate}
        columnsHint="Columns: title, explanation, hsk_level, examples (JSON), exercises (JSON)"
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <AdminTable
          rows={lessons}
          columns={[
            { header: 'Title', cell: (r) => <span className="font-medium">{r.title}</span> },
            {
              header: 'Explanation',
              cell: (r) => <span className="text-muted-foreground line-clamp-1 max-w-xs">{r.explanation}</span>,
            },
            { header: 'Examples', cell: (r) => r.examples.length },
            { header: 'Level', cell: (r) => <Badge variant="secondary">HSK {r.hsk_level}</Badge> },
          ]}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
          emptyMessage="No grammar lessons yet. Add one or import a CSV."
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) closeDialog() }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Edit Lesson' : 'Add Lesson'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Title *" error={errors.title?.message}>
                <Input {...register('title')} placeholder="是…的 Structure" />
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
            <Field label="Explanation *" error={errors.explanation?.message}>
              <textarea
                {...register('explanation')}
                rows={3}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Explain the grammar pattern…"
              />
            </Field>
            <Field
              label='Examples * — JSON array of {chinese, pinyin, english}'
              error={errors.examples?.message}
            >
              <textarea
                {...register('examples')}
                rows={6}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring resize-y"
                placeholder='[{"chinese":"我是学生","pinyin":"wǒ shì xuéshēng","english":"I am a student"}]'
              />
            </Field>
            <Field
              label="Exercises (optional) — JSON array of {prompt, answer}"
              error={errors.exercises?.message}
            >
              <textarea
                {...register('exercises')}
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring resize-y"
                placeholder='[{"prompt":"Translate: I am a teacher","answer":"我是老师"}]'
              />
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
        label={deleteTarget?.title ?? ''}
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
