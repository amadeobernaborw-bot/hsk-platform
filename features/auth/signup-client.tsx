'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AuthForm } from './auth-form'
import { signUp } from '@/services/auth'
import type { AuthFormValues } from '@/schemas/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function SignupClient() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(values: AuthFormValues) {
    setError(null)
    setIsSubmitting(true)
    try {
      await signUp(values.email, values.password)
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign up.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-lg">Create your account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AuthForm
            submitLabel="Sign up"
            pendingLabel="Creating account…"
            passwordAutoComplete="new-password"
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
          />
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
