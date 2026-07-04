import { cn } from '@/lib/utils'
import type { TaskStatus } from '@/types/api'

const CONFIG: Record<
  TaskStatus,
  { label: string; wrapperClass: string; dotClass: string }
> = {
  todo: {
    label: 'To Do',
    wrapperClass: 'bg-zinc-500/10 text-zinc-600 ring-1 ring-zinc-500/20',
    dotClass: 'bg-zinc-400',
  },
  in_progress: {
    label: 'In Progress',
    wrapperClass: 'bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/20',
    dotClass: 'bg-blue-500',
  },
  in_review: {
    label: 'In Review',
    wrapperClass: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20',
    dotClass: 'bg-amber-500',
  },
  done: {
    label: 'Done',
    wrapperClass: 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20',
    dotClass: 'bg-emerald-500',
  },
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { label, wrapperClass, dotClass } = CONFIG[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-[3px] text-[11px] font-medium',
        wrapperClass,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClass)} aria-hidden />
      {label}
    </span>
  )
}
