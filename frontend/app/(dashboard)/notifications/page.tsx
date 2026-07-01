'use client'

import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { notifications as notificationsApi } from '@/lib/api'
import { cn, formatRelativeDate } from '@/lib/utils'

export default function NotificationsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list(),
  })

  const items = data?.items ?? []
  const isEmpty = !isLoading && items.length === 0

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Notifications
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Updates on your projects and tasks
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-border/40 overflow-hidden rounded-xl border border-border/50">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                'flex items-start gap-3 px-4 py-3',
                !item.is_read && 'bg-white/[0.02]',
              )}
            >
              <span
                className={cn(
                  'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                  item.is_read ? 'bg-transparent' : 'bg-primary',
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-foreground">{item.title}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{item.body}</p>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground/50">
                {formatRelativeDate(item.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className={cn(
          'mb-5 flex h-16 w-16 items-center justify-center rounded-2xl',
          'bg-white/[0.03] ring-1 ring-border/60',
        )}
      >
        <Bell className="h-7 w-7 text-muted-foreground/30" />
      </div>

      <h3 className="text-[15px] font-semibold text-foreground">You're all caught up</h3>
      <p className="mt-1.5 max-w-[280px] text-sm text-muted-foreground">
        Notifications about your projects and tasks will show up here.
      </p>
    </div>
  )
}
