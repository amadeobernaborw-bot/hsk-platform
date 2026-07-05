'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { BookOpen, PencilLine, TextAlignJustify, Translate, GraduationCap, House, SignOut } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { HskLevelSelector } from '@/components/hsk-level-selector'
import { Button } from '@/components/ui/button'
import { signOut } from '@/services/auth'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: House },
  { href: '/flashcards', label: 'Flashcards', icon: BookOpen },
  { href: '/writing', label: 'Writing', icon: PencilLine },
  { href: '/sentences', label: 'Sentences', icon: TextAlignJustify },
  { href: '/translation', label: 'Translation', icon: Translate },
  { href: '/grammar', label: 'Grammar', icon: GraduationCap },
]

export function StudentNav() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="border-b bg-background sticky top-0 z-40">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="flex h-14 items-center justify-between">
          <Link href="/dashboard" className="font-semibold text-primary">
            HSK Study
          </Link>
          <div className="flex items-center gap-2">
            <HskLevelSelector />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <SignOut size={15} className="mr-1.5" />
              Log out
            </Button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-0 -mb-px">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                pathname === href
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
