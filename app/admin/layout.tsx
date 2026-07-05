import Link from 'next/link'
import { adminLogout } from './login/actions'
import { Button } from '@/components/ui/button'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-background border-b">
        <div className="container mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-sm">HSK Admin</span>
            <nav className="flex gap-4 text-sm">
              <Link href="/admin" className="text-muted-foreground hover:text-foreground">
                Vocabulary
              </Link>
              <Link href="/admin/grammar" className="text-muted-foreground hover:text-foreground">
                Grammar
              </Link>
              <Link href="/admin/sentences" className="text-muted-foreground hover:text-foreground">
                Sentences
              </Link>
              <Link href="/admin/translation" className="text-muted-foreground hover:text-foreground">
                Translation
              </Link>
            </nav>
          </div>
          <form action={adminLogout}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="container mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  )
}
