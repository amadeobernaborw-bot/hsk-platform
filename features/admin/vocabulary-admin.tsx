'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getAllVocabulary,
  createVocabulary,
  updateVocabulary,
  deleteVocabulary,
} from '@/services/vocabulary'
import { toVocabularyPayload, type VocabularyFormValues } from '@/schemas/vocabulary'
import type { Vocabulary } from '@/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { VocabularyForm } from './vocabulary-form'
import { VocabularyCsvImport } from './csv-import'
import { PencilSimple, Trash } from '@phosphor-icons/react'

export function VocabularyAdmin() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Vocabulary | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Vocabulary | null>(null)

  const { data: words = [], isLoading } = useQuery({
    queryKey: ['admin-vocabulary'],
    queryFn: () => getAllVocabulary(),
  })

  const createMutation = useMutation({
    mutationFn: (values: VocabularyFormValues) =>
      createVocabulary(toVocabularyPayload(values)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vocabulary'] })
      setDialogOpen(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: VocabularyFormValues }) =>
      updateVocabulary(id, toVocabularyPayload(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vocabulary'] })
      setDialogOpen(false)
      setEditTarget(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteVocabulary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vocabulary'] })
      setDeleteTarget(null)
    },
  })

  function openCreate() {
    setEditTarget(null)
    setDialogOpen(true)
  }

  function openEdit(word: Vocabulary) {
    setEditTarget(word)
    setDialogOpen(true)
  }

  async function handleFormSubmit(values: VocabularyFormValues) {
    if (editTarget) {
      await updateMutation.mutateAsync({ id: editTarget.id, payload: values })
    } else {
      await createMutation.mutateAsync(values)
    }
  }



  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Vocabulary</h1>
          <p className="text-sm text-muted-foreground">{words.length} words</p>
        </div>
        <Button onClick={openCreate} size="sm">
          Add Word
        </Button>
      </div>

      <VocabularyCsvImport
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-vocabulary'] })}
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hanzi</TableHead>
                <TableHead>Pinyin</TableHead>
                <TableHead>Translation</TableHead>
                <TableHead>Level</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {words.map((word) => (
                <TableRow key={word.id}>
                  <TableCell className="font-medium text-lg">{word.hanzi}</TableCell>
                  <TableCell className="text-muted-foreground">{word.pinyin}</TableCell>
                  <TableCell>{word.translation}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">HSK {word.hsk_level}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEdit(word)}
                      >
                        <PencilSimple size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(word)}
                      >
                        <Trash size={14} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {words.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No vocabulary yet. Add words or import a CSV.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) { setDialogOpen(false); setEditTarget(null) } }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editTarget ? 'Edit Word' : 'Add Word'}</DialogTitle>
          </DialogHeader>
          <VocabularyForm
            defaultValues={editTarget ?? undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => { setDialogOpen(false); setEditTarget(null) }}
            isSubmitting={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deleteTarget?.hanzi}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this word and all associated progress data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
