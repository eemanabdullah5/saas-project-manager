'use client'

import { Plus }                                                from 'lucide-react'
import { useDroppable }                                        from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy }        from '@dnd-kit/sortable'
import { cn }                                                  from '@/lib/utils'
import { KanbanCard }                                          from './KanbanCard'
import { AddTaskSheet }                                        from '@/components/tasks/AddTaskSheet'
import type { TaskResponse, TaskStatus }                       from '@/types/api'

// Per-column accent colours used in the header and count pill
const COLUMN_STYLE: Record<TaskStatus, { label: string; dot: string; pill: string }> = {
  todo:        { label: 'text-zinc-500',   dot: 'bg-zinc-400',   pill: 'bg-zinc-500/10   text-zinc-600'   },
  in_progress: { label: 'text-blue-700',   dot: 'bg-blue-500',   pill: 'bg-blue-500/10   text-blue-700'   },
  in_review:   { label: 'text-violet-700', dot: 'bg-violet-500', pill: 'bg-violet-500/10 text-violet-700' },
  done:        { label: 'text-emerald-700',dot: 'bg-emerald-500',pill: 'bg-emerald-500/10 text-emerald-700' },
}

interface KanbanColumnProps {
  id: TaskStatus
  label: string
  tasks: TaskResponse[]
  projectId: string
  onDelete: (id: string) => void
  onOpen: (task: TaskResponse) => void
}

export function KanbanColumn({
  id, label, tasks, projectId, onDelete, onOpen,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })
  const { label: labelClass, dot, pill } = COLUMN_STYLE[id]

  return (
    <div className="flex w-[276px] shrink-0 flex-col gap-2">

      {/* ── Column header ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-1 pb-1">
        <span className={cn('h-1.5 w-1.5 rounded-full', dot)} aria-hidden />
        <h3 className={cn('flex-1 text-[12px] font-semibold uppercase tracking-wider', labelClass)}>
          {label}
        </h3>
        <span className={cn('rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums', pill)}>
          {tasks.length}
        </span>
      </div>

      {/* ── Cards container (droppable) ────────────────────────────────── */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex flex-col gap-2 rounded-xl p-2',
          // Make each column independently scrollable if tasks overflow
          'max-h-[calc(100vh-320px)] overflow-y-auto',
          // Subtle column background — just enough to distinguish from page bg
          'bg-black/[0.02]',
          // Transition colour when a dragged card hovers over this column
          'transition-colors duration-150',
          isOver && 'bg-primary/[0.06] ring-1 ring-primary/20',
        )}
        // Minimum height keeps empty columns as viable drop targets
        style={{ minHeight: 80 }}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} onDelete={onDelete} onOpen={onOpen} />
          ))}
        </SortableContext>

        {/* Empty-column placeholder */}
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center py-6">
            <p className="text-[12px] text-muted-foreground/25 select-none">
              Drop tasks here
            </p>
          </div>
        )}
      </div>

      {/* ── Add task ──────────────────────────────────────────────────── */}
      <div className="px-0.5">
        <AddTaskSheet
          projectId={projectId}
          defaultStatus={id}
          trigger={
            <button
              type="button"
              className={cn(
                'flex w-full items-center gap-2 rounded-md px-2 py-2',
                'text-[13px] text-muted-foreground/70',
                'transition-colors duration-150',
                'hover:bg-black/[0.03] hover:text-foreground',
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              Add task
            </button>
          }
        />
      </div>
    </div>
  )
}
