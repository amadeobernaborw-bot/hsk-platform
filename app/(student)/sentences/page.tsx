import { SentenceBuilderClient } from '@/features/sentences/sentence-builder-client'

export default function SentencesPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Sentence Builder</h1>
      <p className="text-sm text-muted-foreground">Reconstruct the sentence by selecting tokens in order.</p>
      <div className="pt-4">
        <SentenceBuilderClient />
      </div>
    </div>
  )
}
