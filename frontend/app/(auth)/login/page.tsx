'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/providers/AuthProvider'
import { ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4">
      {/* Logo / wordmark */}
      <div className="mb-8 text-center">
        <span className="text-gradient text-2xl font-bold tracking-tight">
          ProjectOS
        </span>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to your workspace
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
          autoComplete="email"
          required
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className={cn(
            'flex w-full items-center justify-center rounded-md',
            'bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground',
            'transition-all duration-150',
            'hover:brightness-110 active:scale-[0.98]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          )}
        >
          {isLoading ? (
            <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            'Continue'
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Don't have an account?{' '}
        <Link
          href="/register"
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Sign up
        </Link>
      </p>
    </div>
  )
}

// ── Shared field component ────────────────────────────────────────────────────

function Field({
  label,
  onChange,
  ...props
}: {
  label: string
  onChange: (v: string) => void
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[13px] font-medium text-foreground/80">
        {label}
      </label>
      <input
        {...props}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'w-full rounded-md border border-input bg-input px-3 py-2',
          'text-sm text-foreground placeholder:text-muted-foreground/40',
          'transition-all duration-150',
          'focus:border-ring/60 focus:outline-none focus:shadow-glow-primary',
        )}
      />
    </div>
  )
}
