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
import { tasks as tasksApi, ApiError } from '@/lib/api'
import { cn, fromDatetimeLocalValue, toDatetimeLocalValue } from '@/lib/utils'
import type { NotificationPreference, TaskPriority, TaskResponse, TaskStatus } from '@/types/api'

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
]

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

interface EditTaskSheetProps {
  task: TaskResponse
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditTaskSheet({ task, projectId, open, onOpenChange }: EditTaskSheetProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [priority, setPriority] = useState<TaskPriority>(task.priority)
  const [dueDate, setDueDate] = useState(task.due_date ? toDatetimeLocalValue(task.due_date) : '')
  const [notificationPreference, setNotificationPreference] = useState<NotificationPreference>(
    task.notification_preference,
  )
  const [error, setError] = useState<string | null>(null)

  const qc = useQueryClient()

  // Re-sync local form state whenever a different task is opened for editing
  useEffect(() => {
    if (open) {
      setTitle(task.title)
      setDescription(task.description ?? '')
      setStatus(task.status)
      setPriority(task.priority)
      setDueDate(task.due_date ? toDatetimeLocalValue(task.due_date) : '')
      setNotificationPreference(task.notification_preference)
      setError(null)
    }
  }, [open, task])

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      tasksApi.update(task.id, {
        title: title.trim(),
        // Explicit null (not undefined) — undefined is dropped from the JSON
        // body, and the backend's exclude_unset PATCH would keep the old value.
        description: description.trim() || null,
        status,
        priority,
        due_date: dueDate ? fromDatetimeLocalValue(dueDate) : null,
        notification_preference: notificationPreference,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', projectId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'mine'] })
      qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['project', projectId] })
      onOpenChange(false)
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Failed to update task.')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setError(null)
    mutate()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent onClick={(e) => e.stopPropagation()}>
        <SheetHeader>
          <SheetTitle>Edit Task</SheetTitle>
          <SheetDescription>Update this task's details.</SheetDescription>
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

            {/* Status — segmented control */}
            <fieldset className="space-y-2">
              <label className="block text-[13px] font-medium text-foreground/80">Status</label>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const active = status === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatus(opt.value)}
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
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={!title.trim() || isPending} className="min-w-[120px]">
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
