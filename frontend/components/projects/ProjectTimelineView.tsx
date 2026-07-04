'use client'

import { CalendarClock } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { TaskStatusBadge } from '@/components/tasks/TaskStatusBadge'
import type { TaskResponse } from '@/types/api'

interface ProjectTimelineViewProps {
  tasks: TaskResponse[]
}

// Minimalist placeholder — a vertical step list ordered by due date.
// A full calendar/timeline view is planned for a later iteration.
export function ProjectTimelineView({ tasks }: ProjectTimelineViewProps) {
  const dated = tasks
    .filter((t): t is TaskResponse & { due_date: string } => !!t.due_date)
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())

  const undated = tasks.filter((t) => !t.due_date)

  if (tasks.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center py-24 text-center">
        <p className="text-[13px] text-muted-foreground/50">No tasks yet.</p>
      </div>
    )
  }

  return (
    <div className="card-surface h-full overflow-y-auto p-6">
      {dated.length > 0 ? (
        <ol className="relative space-y-6 border-l border-border/60 pl-6">
          {dated.map((task) => (
            <li key={task.id} className="relative">
              <span
                className={cn(
                  'absolute -left-[29px] top-0.5 flex h-3 w-3 items-center justify-center rounded-full',
                  'bg-card ring-2',
                  task.status === 'done' ? 'ring-emerald-500' : 'ring-primary',
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    task.status === 'done' ? 'bg-emerald-500' : 'bg-primary',
                  )}
                />
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground/50">
                  {formatDate(task.due_date)}
                </span>
                <TaskStatusBadge status={task.status} />
              </div>
              <p
                className={cn(
                  'mt-1 text-[13px] font-medium text-foreground',
                  task.status === 'done' && 'text-muted-foreground/50 line-through',
                )}
              >
                {task.title}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <CalendarClock className="h-6 w-6 text-muted-foreground/25" />
          <p className="mt-2 text-[13px] text-muted-foreground/50">
            No tasks have a due date yet.
          </p>
        </div>
      )}

      {undated.length > 0 && (
        <div className="mt-8 border-t border-border/40 pt-5">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/50">
            No due date
          </h4>
          <ul className="mt-3 space-y-2">
            {undated.map((task) => (
              <li key={task.id} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-300" aria-hidden />
                <span
                  className={cn(
                    'text-[13px] text-foreground/80',
                    task.status === 'done' && 'text-muted-foreground/50 line-through',
                  )}
                >
                  {task.title}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
