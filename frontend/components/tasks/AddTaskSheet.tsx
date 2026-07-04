'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { tasks as tasksApi, ApiError } from '@/lib/api'
import { useAuth } from '@/providers/AuthProvider'
import { cn, fromDatetimeLocalValue } from '@/lib/utils'
import type { NotificationPreference, TaskPriority, TaskStatus } from '@/types/api'

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const NOTIFICATION_OPTIONS: { value: NotificationPreference; label: string }[] = [
  { value: 'none', label: 'No notification' },
  { value: 'at_deadline', label: 'At deadline' },
  { value: 'one_day_before', label: '1 day before' },
  { value: 'daily', label: 'Daily until deadline' },
]

interface AddTaskSheetProps {
  projectId: string
  defaultStatus: TaskStatus
  trigger: React.ReactNode
}

export function AddTaskSheet({ projectId, defaultStatus, trigger }: AddTaskSheetProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [notificationPreference, setNotificationPreference] =
    useState<NotificationPreference>('none')
  const [error, setError] = useState<string | null>(null)

  const qc = useQueryClient()
  const { user } = useAuth()

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      tasksApi.create({
        project_id: projectId,
        title: title.trim(),
        description: description.trim() || undefined,
        assignee_id: user?.id,
        status: defaultStatus,
        priority,
        due_date: dueDate ? fromDatetimeLocalValue(dueDate) : undefined,
        notification_preference: notificationPreference,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', projectId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'mine'] })
      qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['project', projectId] })
      doClose()
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to create task.')
    },
  })

  function doClose() {
    setOpen(false)
    setTimeout(() => {
      setTitle('')
      setDescription('')
      setPriority('medium')
      setDueDate('')
      setNotificationPreference('none')
      setError(null)
    }, 250)
  }

  function handleOpenChange(next: boolean) {
    if (!next) doClose()
    else setOpen(true)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setError(null)
    mutate()
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>

      <SheetContent>
        <SheetHeader>
          <SheetTitle>New Task</SheetTitle>
          <SheetDescription>Add a task to this project.</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            {/* Title */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Title <span className="text-destructive" aria-hidden>*</span>
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Fix login redirect bug"
                autoFocus
                required
                maxLength={500}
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
                placeholder="What needs to be done?"
                rows={3}
                className={cn(
                  'w-full resize-none rounded-md border border-border bg-input px-3 py-2',
                  'text-sm text-foreground placeholder:text-muted-foreground/35',
                  'transition-all duration-150',
                  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
                )}
              />
            </fieldset>

            {/* Priority — segmented control */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">Priority</label>
              <div className="grid grid-cols-4 gap-2">
                {PRIORITY_OPTIONS.map((opt) => {
                  const active = priority === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPriority(opt.value)}
                      className={cn(
                        'rounded-lg border px-2 py-2 text-center',
                        'text-[13px] font-medium transition-all duration-150',
                        active
                          ? 'border-primary/40 bg-primary/[0.08] text-primary'
                          : 'border-border/60 bg-transparent text-muted-foreground hover:border-border hover:text-foreground',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {/* Due date — date picker */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Deadline
                <span className="ml-1.5 text-[11px] font-normal text-muted-foreground/50">
                  optional
                </span>
              </label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={cn(
                  'w-full rounded-md border border-border bg-input px-3 py-2',
                  'text-sm text-foreground',
                  'transition-all duration-150',
                  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
                  '[color-scheme:light]',
                )}
              />
            </fieldset>

            {/* Notification preference — dropdown */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">
                Notify me
              </label>
              <select
                value={notificationPreference}
                onChange={(e) =>
                  setNotificationPreference(e.target.value as NotificationPreference)
                }
                className={cn(
                  'w-full rounded-md border border-border bg-input px-3 py-2',
                  'text-sm text-foreground',
                  'transition-all duration-150',
                  'focus:border-ring/50 focus:outline-none focus:shadow-glow-primary',
                )}
              >
                {NOTIFICATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </fieldset>

            {/* Error message */}
            {error && (
              <div className="rounded-lg bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive ring-1 ring-destructive/20">
                {error}
              </div>
            )}
          </div>

          <SheetFooter>
            <Button type="button" variant="ghost" onClick={doClose} disabled={isPending}>
              Cancel
            </Button>

            <Button type="submit" disabled={!title.trim() || isPending} className="min-w-[120px]">
              {isPending ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin-slow rounded-full border-2 border-primary-foreground/25 border-t-primary-foreground" />
                  Creating…
                </>
              ) : (
                'Create task'
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
