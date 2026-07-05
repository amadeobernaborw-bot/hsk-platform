'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AuthForm } from './auth-form'
import { signIn } from '@/services/auth'
import type { AuthFormValues } from '@/schemas/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function LoginClient() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(values: AuthFormValues) {
    setError(null)
    setIsSubmitting(true)
    try {
      await signIn(values.email, values.password)
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-lg">Sign in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AuthForm
            submitLabel="Sign in"
            pendingLabel="Signing in…"
            passwordAutoComplete="current-password"
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
          />
          <p className="text-center text-sm text-muted-foreground">
            No account?{' '}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
