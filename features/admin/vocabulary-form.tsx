'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { vocabularyFormSchema, type VocabularyFormValues } from '@/schemas/vocabulary'
import type { Vocabulary } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface VocabularyFormProps {
  defaultValues?: Partial<Vocabulary>
  onSubmit: (values: VocabularyFormValues) => Promise<void>
  onCancel: () => void
  isSubmitting: boolean
}

export function VocabularyForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
}: VocabularyFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<VocabularyFormValues>({
    resolver: zodResolver(vocabularyFormSchema),
    defaultValues: {
      hanzi: defaultValues?.hanzi ?? '',
      simplified: defaultValues?.simplified ?? '',
      traditional: defaultValues?.traditional ?? '',
      pinyin: defaultValues?.pinyin ?? '',
      translation: defaultValues?.translation ?? '',
      hsk_level: defaultValues?.hsk_level ?? 1,
      stroke_count: defaultValues?.stroke_count ?? '',
      radical: defaultValues?.radical ?? '',
      components: defaultValues?.components?.join(', ') ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Hanzi *" error={errors.hanzi?.message}>
          <Input {...register('hanzi')} placeholder="学习" />
        </Field>
        <Field label="HSK Level *" error={errors.hsk_level?.message}>
          <Select
            defaultValue={String(defaultValues?.hsk_level ?? 1)}
            onValueChange={(v) => setValue('hsk_level', Number(v))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">HSK 1</SelectItem>
              <SelectItem value="2">HSK 2</SelectItem>
              <SelectItem value="3">HSK 3</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Simplified *" error={errors.simplified?.message}>
          <Input {...register('simplified')} placeholder="学习" />
        </Field>
        <Field label="Traditional" error={errors.traditional?.message}>
          <Input {...register('traditional')} placeholder="學習" />
        </Field>
      </div>

      <Field label="Pinyin *" error={errors.pinyin?.message}>
        <Input {...register('pinyin')} placeholder="xuéxí" />
      </Field>

      <Field label="Translation *" error={errors.translation?.message}>
        <Input {...register('translation')} placeholder="study" />
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Stroke Count" error={errors.stroke_count?.message}>
          <Input {...register('stroke_count')} type="number" min={1} placeholder="16" />
        </Field>
        <Field label="Radical" error={errors.radical?.message}>
          <Input {...register('radical')} placeholder="子" />
        </Field>
        <Field label="Components (comma-separated)" error={errors.components?.message}>
          <Input {...register('components')} placeholder="学, 习" />
        </Field>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
