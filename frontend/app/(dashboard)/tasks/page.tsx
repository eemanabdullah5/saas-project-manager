'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CheckSquare2, Calendar } from 'lucide-react'
import { tasks as tasksApi, projects as projectsApi } from '@/lib/api'
import { useAuth } from '@/providers/AuthProvider'
import type { TaskStatus } from '@/types/api'
import { PriorityBadge } from '@/components/kanban/PriorityBadge'
import { TaskStatusBadge } from '@/components/tasks/TaskStatusBadge'
import { cn, formatDate } from '@/lib/utils'

// ── Filter type ───────────────────────────────────────────────────────────────
type FilterValue = TaskStatus | 'all'

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all',         label: 'All'         },
  { value: 'todo',        label: 'To Do'       },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review',   label: 'In Review'   },
  { value: 'done',        label: 'Done'        },
]

// ── Page ──────────────────────────────────────────────────────────────────────
export default function MyTasksPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState<FilterValue>('all')

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['tasks', 'mine', user?.id, filter],
    queryFn: () =>
      tasksApi.me({
        status: filter !== 'all' ? filter : undefined,
        limit: 500,
      }),
    enabled: !!user,
  })

  // Project names for context — resolved client-side from a single bulk fetch.
  const { data: projectsData } = useQuery({
    queryKey: ['projects', 'summary'],
    queryFn: () => projectsApi.list({ limit: 500 }),
    staleTime: 60_000,
  })

  const projectNames = useMemo(() => {
    const map: Record<string, string> = {}
    for (const project of projectsData?.items ?? []) map[project.id] = project.name
    return map
  }, [projectsData])

  const taskList = tasksData?.items ?? []
  const isEmpty = !isLoading && taskList.length === 0

  return (
    <div className="animate-fade-up space-y-6">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          My Tasks
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {tasksData
            ? `${tasksData.total} task${tasksData.total !== 1 ? 's' : ''} assigned to you`
            : 'Everything assigned to you, across every project'}
        </p>
      </div>

      {/* ── Status filter pills ───────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-border/40 pb-4">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-[13px] font-medium',
              'transition-colors duration-150',
              filter === f.value
                ? 'bg-white/[0.08] text-foreground'
                : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground/70',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Content area ──────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border/50">
          <ul className="divide-y divide-border/40">
            {taskList.map((task) => (
              <li
                key={task.id}
                className={cn(
                  'flex items-center gap-4 px-4 py-3',
                  'transition-colors duration-150 hover:bg-white/[0.02]',
                )}
              >
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      'truncate text-[13px] font-medium text-foreground',
                      task.status === 'done' && 'text-muted-foreground/50 line-through',
                    )}
                  >
                    {task.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground/60">
                    {projectNames[task.project_id] ?? 'Unknown project'}
                  </p>
                </div>

                <PriorityBadge priority={task.priority} />
                <TaskStatusBadge status={task.status} />

                {task.due_date && (
                  <div className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground/50">
                    <Calendar className="h-3 w-3 shrink-0" aria-hidden />
                    {formatDate(task.due_date)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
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
        <CheckSquare2 className="h-7 w-7 text-muted-foreground/30" />
      </div>

      <h3 className="text-[15px] font-semibold text-foreground">
        No tasks assigned
      </h3>
      <p className="mt-1.5 max-w-[280px] text-sm text-muted-foreground">
        Tasks assigned to you across all projects will show up here.
      </p>
    </div>
  )
}
