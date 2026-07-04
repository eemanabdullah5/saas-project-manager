'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS }         from '@dnd-kit/utilities'
import { Calendar, Trash2 } from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { PriorityBadge } from './PriorityBadge'
import type { TaskPriority, TaskResponse } from '@/types/api'

// Left-border accent colour per priority — the single strongest visual cue
const PRIORITY_BORDER: Record<TaskPriority, string> = {
  critical: 'border-l-red-500',
  high:     'border-l-orange-500',
  medium:   'border-l-blue-500/70',
  low:      'border-l-zinc-700',
}

interface KanbanCardProps {
  task: TaskResponse
  onDelete?: (id: string) => void
  onOpen?: (task: TaskResponse) => void
  /** True when rendered inside <DragOverlay> — adds elevation effect */
  isDragging?: boolean
}

export function KanbanCard({ task, onDelete, onOpen, isDragging = false }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isPlaceholder,
  } = useSortable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform:  CSS.Transform.toString(transform),
        transition,
      }}
      // The 8px activation constraint on PointerSensor means clicking
      // interactive children (trash button) won't accidentally start a drag.
      {...attributes}
      {...listeners}
      onClick={() => onOpen?.(task)}
      className={cn(
        'group relative select-none',
        'rounded-xl border border-l-2 border-border bg-card px-4 py-4',
        PRIORITY_BORDER[task.priority],
        'cursor-grab active:cursor-grabbing',
        'transition-all duration-150',

        // ── Source placeholder while dragging ──────────────────────────────
        isPlaceholder && 'pointer-events-none opacity-30 scale-[0.97]',

        // ── Drag-overlay elevation (isDragging prop from parent) ───────────
        isDragging && [
          'cursor-grabbing shadow-panel',
          'scale-[1.03] rotate-[0.6deg]',
          'border-primary/40',
        ],

        // ── Normal hover — lift + electric-blue border, per the Stitch spec ─
        !isPlaceholder && !isDragging &&
          'hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover',
      )}
    >
      {/* ── Priority + delete row ──────────────────────────────────────── */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <PriorityBadge priority={task.priority} />

        {onDelete && (
          <button
            type="button"
            // stopPropagation so the click doesn't also activate dnd listeners
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
            className={cn(
              'flex h-5 w-5 shrink-0 items-center justify-center rounded',
              'text-transparent transition-all duration-100',
              'group-hover:text-muted-foreground/30',
              'hover:!text-destructive hover:bg-destructive/10',
            )}
            aria-label="Delete task"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* ── Title ─────────────────────────────────────────────────────── */}
      <p
        className={cn(
          'text-[13px] font-medium leading-snug text-foreground',
          task.status === 'done' && 'text-muted-foreground/50 line-through',
        )}
      >
        {task.title}
      </p>

      {/* ── Due date ──────────────────────────────────────────────────── */}
      {task.due_date && (
        <div className="mt-2.5 flex items-center gap-1 text-[11px] text-muted-foreground/40">
          <Calendar className="h-3 w-3 shrink-0" aria-hidden />
          {formatDate(task.due_date)}
        </div>
      )}
    </div>
  )
}
