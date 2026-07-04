'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/providers/AuthProvider'
import { ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import { GoogleButton } from '@/components/auth/GoogleButton'

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  )
}

function RegisterForm() {
  const { signUp } = useAuth()
  const searchParams = useSearchParams()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [orgName, setOrgName] = useState('')
  const [orgSlug, setOrgSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  function handleOrgNameChange(value: string) {
    setOrgName(value)
    if (!slugEdited) setOrgSlug(toSlug(value))
  }

  function handleOrgSlugChange(value: string) {
    setSlugEdited(true)
    setOrgSlug(toSlug(value))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    try {
      await signUp({
        email,
        password,
        full_name: fullName,
        organization_name: orgName,
        organization_slug: orgSlug,
      })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4">
      <div className="mb-8 text-center">
        <span className="text-gradient text-2xl font-bold lowercase tracking-tight">
          pace
        </span>
        <p className="mt-2 text-sm text-muted-foreground">
          Create your workspace
        </p>
      </div>

      <div className="card-surface space-y-4 p-6">
        <GoogleButton onError={setError} />

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border/60" aria-hidden />
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground/50">
            or
          </span>
          <span className="h-px flex-1 bg-border/60" aria-hidden />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label="Full name"
            type="text"
            value={fullName}
            onChange={setFullName}
            placeholder="Jane Smith"
            autoComplete="name"
            required
          />
          <Field
            label="Work email"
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
            autoComplete="new-password"
            minLength={8}
            maxLength={100}
            required
          />

          <div className="border-t border-border/40 pt-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Organization
            </p>
            <div className="space-y-4">
              <Field
                label="Organization name"
                type="text"
                value={orgName}
                onChange={handleOrgNameChange}
                placeholder="Acme Inc."
                autoComplete="organization"
                required
              />
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-foreground/80">
                  URL slug
                </label>
                <div className="flex items-center rounded-md border border-input bg-input">
                  <span className="select-none pl-3 text-sm text-muted-foreground/60">
                    /
                  </span>
                  <input
                    type="text"
                    value={orgSlug}
                    onChange={(e) => handleOrgSlugChange(e.target.value)}
                    placeholder="acme-inc"
                    autoComplete="off"
                    minLength={2}
                    maxLength={100}
                    pattern="[a-z0-9][a-z0-9-]*[a-z0-9]"
                    title="Lowercase letters, digits, and hyphens; must start and end with alphanumeric."
                    required
                    className={cn(
                      'flex-1 bg-transparent px-1.5 py-2',
                      'text-sm text-foreground placeholder:text-muted-foreground/40',
                      'focus:outline-none',
                    )}
                  />
                </div>
              </div>
            </div>
          </div>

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
              'Create workspace'
            )}
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-primary transition-colors hover:text-primary/80"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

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
