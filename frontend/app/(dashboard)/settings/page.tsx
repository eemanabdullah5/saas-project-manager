'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { auth, organizations as organizationsApi, ApiError } from '@/lib/api'
import { useAuth } from '@/providers/AuthProvider'
import { cn, getInitials } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const inputClass = cn(
  'w-full rounded-md border border-input bg-input px-3 py-2',
  'text-sm text-foreground placeholder:text-muted-foreground/35',
  'transition-all duration-150',
  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
  'disabled:cursor-not-allowed disabled:opacity-50',
)

const labelClass = 'block text-[13px] font-medium text-foreground/80'

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="card-surface rounded-xl p-6">
      <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
      <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { user } = useAuth()

  return (
    <div className="animate-fade-up max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Manage your profile, security, and organization
        </p>
      </div>

      <ProfileSection />
      <PasswordSection />
      {user && <OrganizationSection />}
    </div>
  )
}

// ── Profile ───────────────────────────────────────────────────────────────────
function ProfileSection() {
  const { user, refreshUser } = useAuth()
  const [fullName, setFullName] = useState(user?.full_name ?? '')
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) setFullName(user.full_name)
  }, [user])

  const { mutate, isPending } = useMutation({
    mutationFn: () => auth.updateProfile({ full_name: fullName.trim() }),
    onSuccess: async () => {
      await refreshUser()
      setStatus('success')
      setTimeout(() => setStatus('idle'), 2000)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to update profile.')
      setStatus('error')
    },
  })

  return (
    <SettingsSection title="Profile" description="Your personal account information">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
            'bg-indigo-500/20 text-[15px] font-semibold text-indigo-300',
            'ring-1 ring-indigo-500/30',
          )}
        >
          {user?.full_name ? getInitials(user.full_name) : '–'}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {user?.full_name ?? 'Loading…'}
          </p>
          <p className="truncate text-[13px] text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setError(null)
          if (fullName.trim()) mutate()
        }}
        className="space-y-4"
      >
        <fieldset className="space-y-2">
          <label className={labelClass}>Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={255}
            required
            className={inputClass}
          />
        </fieldset>

        <fieldset className="space-y-2">
          <label className={labelClass}>Email</label>
          <input value={user?.email ?? ''} disabled className={inputClass} />
        </fieldset>

        {error && (
          <p className="text-[13px] text-destructive">{error}</p>
        )}

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            size="sm"
            disabled={isPending || !fullName.trim() || fullName === user?.full_name}
          >
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
          {status === 'success' && (
            <span className="text-[13px] text-emerald-400">Saved</span>
          )}
        </div>
      </form>
    </SettingsSection>
  )
}

// ── Password ──────────────────────────────────────────────────────────────────
function PasswordSection() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      auth.changePassword({ current_password: currentPassword, new_password: newPassword }),
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to change password.')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }
    mutate()
  }

  return (
    <SettingsSection title="Password" description="Change your account password">
      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="space-y-2">
          <label className={labelClass}>Current password</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className={inputClass}
          />
        </fieldset>

        <fieldset className="space-y-2">
          <label className={labelClass}>New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
            className={inputClass}
          />
        </fieldset>

        <fieldset className="space-y-2">
          <label className={labelClass}>Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
            className={inputClass}
          />
        </fieldset>

        {error && <p className="text-[13px] text-destructive">{error}</p>}

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            size="sm"
            disabled={isPending || !currentPassword || !newPassword || !confirmPassword}
          >
            {isPending ? 'Updating…' : 'Update password'}
          </Button>
          {success && <span className="text-[13px] text-emerald-400">Password updated</span>}
        </div>
      </form>
    </SettingsSection>
  )
}

// ── Organization ──────────────────────────────────────────────────────────────
function OrganizationSection() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const canEdit = user?.role === 'owner' || user?.role === 'admin'

  const { data: org, isLoading } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: () => organizationsApi.get(),
  })

  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (org) setName(org.name)
  }, [org])

  const { mutate, isPending } = useMutation({
    mutationFn: () => organizationsApi.update({ name: name.trim() }),
    onSuccess: (updated) => {
      qc.setQueryData(['organization', 'me'], updated)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to update organization.')
    },
  })

  return (
    <SettingsSection
      title="Organization"
      description={canEdit ? 'Manage your organization details' : 'Your organization details'}
    >
      {isLoading ? (
        <div className="skeleton h-9 w-full rounded-md" />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setError(null)
            if (canEdit && name.trim()) mutate()
          }}
          className="space-y-4"
        >
          <fieldset className="space-y-2">
            <label className={labelClass}>Organization name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canEdit}
              maxLength={255}
              className={inputClass}
            />
          </fieldset>

          <fieldset className="space-y-2">
            <label className={labelClass}>Slug</label>
            <input value={org?.slug ?? ''} disabled className={inputClass} />
          </fieldset>

          {error && <p className="text-[13px] text-destructive">{error}</p>}

          {canEdit && (
            <div className="flex items-center gap-3">
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !name.trim() || name === org?.name}
              >
                {isPending ? 'Saving…' : 'Save changes'}
              </Button>
              {success && <span className="text-[13px] text-emerald-400">Saved</span>}
            </div>
          )}
        </form>
      )}
    </SettingsSection>
  )
}
