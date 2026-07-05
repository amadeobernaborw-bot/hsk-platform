'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  PencilLine,
  TextAlignJustify,
  Translate,
  GraduationCap,
  Fire,
  Star,
  CheckCircle,
} from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useUser } from '@/hooks/useUser'
import { useHskLevels } from '@/hooks/useHskLevels'
import { getUserStats } from '@/services/user-stats'

const QUICK_ACCESS = [
  { href: '/flashcards', label: 'Flashcards', icon: BookOpen, description: 'Review vocabulary cards' },
  { href: '/writing', label: 'Writing', icon: PencilLine, description: 'Practice Hanzi recall' },
  { href: '/sentences', label: 'Sentence Builder', icon: TextAlignJustify, description: 'Reconstruct sentences' },
  { href: '/translation', label: 'Translation', icon: Translate, description: 'Translate between EN and ZH' },
  { href: '/grammar', label: 'Grammar', icon: GraduationCap, description: 'Study grammar lessons' },
]

export function DashboardClient() {
  const { user, isLoading: userLoading } = useUser()
  const { activeLevels } = useHskLevels()

  const { data: stats } = useQuery({
    queryKey: ['user-stats', user?.id],
    queryFn: () => getUserStats(user!.id),
    enabled: !!user,
  })

  if (userLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Studying HSK {activeLevels.join(', ')}
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Current Streak"
            value={stats.current_streak}
            unit="days"
            icon={<Fire size={18} className="text-orange-500" />}
          />
          <StatCard
            label="Words Learned"
            value={stats.words_learned}
            icon={<BookOpen size={18} className="text-primary" />}
          />
          <StatCard
            label="Words Mastered"
            value={stats.words_mastered}
            icon={<Star size={18} className="text-yellow-500" />}
          />
          <StatCard
            label="Exercises Done"
            value={stats.exercises_completed}
            icon={<CheckCircle size={18} className="text-green-500" />}
          />
        </div>
      )}

      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
          Study Modules
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {QUICK_ACCESS.map(({ href, label, icon: Icon, description }) => (
            <Link key={href} href={href}>
              <Card className="hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon size={18} className="text-primary" />
                    {label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  unit,
  icon,
}: {
  label: string
  value: number
  unit?: string
  icon: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground">{label}</span>
          {icon}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold">{value}</span>
          {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
        </div>
      </CardContent>
    </Card>
  )
}
