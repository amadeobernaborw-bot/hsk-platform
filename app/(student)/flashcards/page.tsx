import { FlashcardsClient } from '@/features/flashcards/flashcards-client'

export default function FlashcardsPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Flashcards</h1>
      <FlashcardsClient />
    </div>
  )
}
