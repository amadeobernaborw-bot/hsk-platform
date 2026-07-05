import { GrammarClient } from '@/features/grammar/grammar-client'

export default function GrammarPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Grammar</h1>
      <p className="text-sm text-muted-foreground">Study grammar patterns with examples and exercises.</p>
      <div className="pt-4">
        <GrammarClient />
      </div>
    </div>
  )
}
