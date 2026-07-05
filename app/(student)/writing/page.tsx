import { WritingClient } from '@/features/writing/writing-client'

export default function WritingPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Writing Practice</h1>
      <p className="text-sm text-muted-foreground">Write the character from memory, then reveal to check.</p>
      <div className="pt-4">
        <WritingClient />
      </div>
    </div>
  )
}
