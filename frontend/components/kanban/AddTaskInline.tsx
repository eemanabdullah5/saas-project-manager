'use client'

import { useRef, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AddTaskInlineProps {
  onAdd: (title: string) => void
  isLoading?: boolean
}

export function AddTaskInline({ onAdd, isLoading }: AddTaskInlineProps) {
  const [active, setActive] = useState(false)
  const [value, setValue]   = useState('')
  const inputRef            = useRef<HTMLInputElement>(null)

  function activate() {
    setActive(true)
    // Let the DOM update before focusing
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function cancel() {
    setActive(false)
    setValue('')
  }

  function submit() {
    const title = value.trim()
    if (!title) { cancel(); return }
    onAdd(title)
    setValue('')
    // Stay active so users can rapid-fire add tasks
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter')  { e.preventDefault(); submit() }
    if (e.key === 'Escape') { e.preventDefault(); cancel() }
  }

  if (!active) {
    return (
      <button
        type="button"
        onClick={activate}
        className={cn(
          'flex w-full items-center gap-2 rounded-md px-2 py-2',
          'text-[13px] text-muted-foreground/40',
          'transition-colors duration-150',
          'hover:bg-white/[0.04] hover:text-muted-foreground',
        )}
      >
        <Plus className="h-3.5 w-3.5" />
        Add task
      </button>
    )
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-primary/30 bg-card p-3',
        'animate-fade-up space-y-2.5',
      )}
    >
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Task title…"
        disabled={isLoading}
        className={cn(
          'w-full bg-transparent text-[13px] text-foreground',
          'placeholder:text-muted-foreground/30',
          'focus:outline-none',
          'disabled:opacity-50',
        )}
      />

      <div className="flex items-center gap-1.5">
        {/* Confirm */}
        <button
          type="button"
          onClick={submit}
          disabled={!value.trim() || isLoading}
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-md',
            'bg-primary/10 text-primary',
            'transition-colors duration-100',
            'hover:bg-primary/20',
            'disabled:opacity-30 disabled:cursor-not-allowed',
          )}
          aria-label="Confirm"
        >
          {isLoading
            ? <span className="h-3 w-3 animate-spin-slow rounded-full border-2 border-primary/30 border-t-primary" />
            : <Check className="h-3.5 w-3.5" />
          }
        </button>

        {/* Cancel */}
        <button
          type="button"
          onClick={cancel}
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-md',
            'text-muted-foreground/40 transition-colors duration-100',
            'hover:bg-white/[0.06] hover:text-foreground',
          )}
          aria-label="Cancel"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <span className="text-[10px] text-muted-foreground/25">
          Enter ↵ &nbsp;·&nbsp; Esc
        </span>
      </div>
    </div>
  )
}
