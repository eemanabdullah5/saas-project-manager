'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { projects as projectsApi, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { ProjectResponse, ProjectStatus } from '@/types/api'

const STATUS_OPTIONS: { value: ProjectStatus; label: string; description: string }[] = [
  { value: 'active',    label: 'Active',    description: 'In progress' },
  { value: 'completed', label: 'Completed', description: 'Finished'    },
  { value: 'archived',  label: 'Archived',  description: 'Hidden'      },
]

interface EditProjectSheetProps {
  project: ProjectResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditProjectSheet({ project, open, onOpenChange }: EditProjectSheetProps) {
  const [name, setName]               = useState(project.name)
  const [description, setDescription] = useState(project.description ?? '')
  const [status, setStatus]           = useState<ProjectStatus>(project.status)
  const [error, setError]             = useState<string | null>(null)

  const qc = useQueryClient()

  // Re-sync local form state whenever a different project is opened for editing
  useEffect(() => {
    if (open) {
      setName(project.name)
      setDescription(project.description ?? '')
      setStatus(project.status)
      setError(null)
    }
  }, [open, project])

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      projectsApi.update(project.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        status,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['project', project.id] })
      onOpenChange(false)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to update project.')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setError(null)
    mutate()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent onClick={(e) => e.stopPropagation()}>
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <SheetHeader>
          <SheetTitle>Edit Project</SheetTitle>
          <SheetDescription>Update your project's details.</SheetDescription>
        </SheetHeader>

        {/* ── Form ───────────────────────────────────────────────────────── */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {/* Name */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Name <span className="text-destructive" aria-hidden>*</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Q3 Marketing Redesign"
                autoFocus
                required
                maxLength={255}
                className={cn(
                  'w-full rounded-md border border-border bg-input px-3 py-2',
                  'text-sm text-foreground placeholder:text-muted-foreground/35',
                  'transition-all duration-150',
                  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
                )}
              />
            </fieldset>

            {/* Description */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Description
                <span className="ml-1.5 text-[11px] font-normal text-muted-foreground/50">
                  optional
                </span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this project about?"
                rows={3}
                className={cn(
                  'w-full resize-none rounded-md border border-border bg-input px-3 py-2',
                  'text-sm text-foreground placeholder:text-muted-foreground/35',
                  'transition-all duration-150',
                  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
                )}
              />
            </fieldset>

            {/* Status picker — segmented control */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const active = status === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatus(opt.value)}
                      className={cn(
                        'flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2.5',
                        'text-left transition-all duration-150',
                        active
                          ? 'border-primary/40 bg-primary/[0.08] text-primary'
                          : 'border-border/60 bg-transparent text-muted-foreground hover:border-border hover:text-foreground',
                      )}
                    >
                      <span className="text-[13px] font-medium">{opt.label}</span>
                      <span
                        className={cn(
                          'text-[10px]',
                          active ? 'text-primary/70' : 'text-muted-foreground/50',
                        )}
                      >
                        {opt.description}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Error message */}
            {error && (
              <div className="rounded-lg bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive ring-1 ring-destructive/20">
                {error}
              </div>
            )}
          </div>

          {/* ── Footer ───────────────────────────────────────────────────── */}
          <SheetFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={!name.trim() || isPending}
              className="min-w-[120px]"
            >
              {isPending ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin-slow rounded-full border-2 border-primary-foreground/25 border-t-primary-foreground" />
                  Saving…
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
