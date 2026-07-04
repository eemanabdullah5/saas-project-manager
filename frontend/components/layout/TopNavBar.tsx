'use client'

import Link from 'next/link'
import { Bell, Plus, Search } from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'
import { useDeadlineAlerts } from '@/hooks/useDeadlineAlerts'
import { AddTaskSheet } from '@/components/tasks/AddTaskSheet'
import { Button } from '@/components/ui/button'

export type ProjectTab = 'overview' | 'timeline' | 'board' | 'list'

const TABS: { id: ProjectTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'board', label: 'Board' },
  { id: 'list', label: 'List' },
]

interface TopNavBarProps {
  title: string
  projectId: string
  activeTab: ProjectTab
  onTabChange: (tab: ProjectTab) => void
}

export function TopNavBar({ title, projectId, activeTab, onTabChange }: TopNavBarProps) {
  const { user } = useAuth()
  const deadlineAlerts = useDeadlineAlerts()

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between',
        'border-b border-border bg-card px-6',
      )}
    >
      {/* ── Left: title + view tabs ─────────────────────────────────────── */}
      <div className="flex items-center gap-8">
        <span className="text-[20px] font-extrabold tracking-tight text-foreground">
          {title}
        </span>

        <nav className="hidden items-center gap-6 md:flex">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'pb-2 text-[15px] font-semibold transition-all duration-200',
                  active
                    ? 'border-b-2 border-primary text-primary'
                    : 'border-b-2 border-transparent text-muted-foreground/60 hover:text-foreground/80',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* ── Right: search, notifications, add task, avatar ──────────────── */}
      <div className="flex items-center gap-4">
        <div className="relative hidden lg:block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/50"
            aria-hidden
          />
          <input
            type="text"
            placeholder="Search tasks..."
            className={cn(
              'w-64 rounded-full border-none bg-muted py-1.5 pl-9 pr-4',
              'text-[13px] text-foreground placeholder:text-muted-foreground/50',
              'focus:outline-none focus:ring-2 focus:ring-primary/40',
            )}
          />
        </div>

        <Link
          href="/notifications"
          className={cn(
            'relative flex h-9 w-9 items-center justify-center rounded-full',
            'text-muted-foreground/70 transition-colors duration-150',
            'hover:bg-muted hover:text-foreground',
          )}
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" />
          {deadlineAlerts.length > 0 && (
            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive ring-2 ring-card"
              aria-hidden
            />
          )}
        </Link>

        <AddTaskSheet
          projectId={projectId}
          defaultStatus="todo"
          trigger={
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </Button>
          }
        />

        <span
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
            'bg-primary/10 text-[11px] font-semibold text-primary ring-1 ring-primary/20',
          )}
        >
          {user?.full_name ? getInitials(user.full_name) : '–'}
        </span>
      </div>
    </header>
  )
}
