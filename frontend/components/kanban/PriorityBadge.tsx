import { cn } from '@/lib/utils'
import type { TaskPriority } from '@/types/api'

// Used both in KanbanCard and future task detail sheet.
const CONFIG: Record<
  TaskPriority,
  { label: string; textClass: string; dotClass: string }
> = {
  critical: {
    label:     'Critical',
    textClass: 'text-red-400',
    dotClass:  'bg-red-500',
  },
  high: {
    label:     'High',
    textClass: 'text-orange-400',
    dotClass:  'bg-orange-500',
  },
  medium: {
    label:     'Medium',
    textClass: 'text-blue-400',
    dotClass:  'bg-blue-500',
  },
  low: {
    label:     'Low',
    textClass: 'text-zinc-500',
    dotClass:  'bg-zinc-600',
  },
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { label, textClass, dotClass } = CONFIG[priority]
  return (
    <span className={cn('flex items-center gap-1 text-[11px] font-semibold', textClass)}>
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClass)} aria-hidden />
      {label}
    </span>
  )
}
