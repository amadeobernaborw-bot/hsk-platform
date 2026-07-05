import { TranslationClient } from '@/features/translation/translation-client'

export default function TranslationPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Translation</h1>
      <p className="text-sm text-muted-foreground">Translate sentences between English and Chinese.</p>
      <div className="pt-4">
        <TranslationClient />
      </div>
    </div>
  )
}
