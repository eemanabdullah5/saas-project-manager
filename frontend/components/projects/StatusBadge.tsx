import { cn } from '@/lib/utils'
import type { ProjectStatus } from '@/types/api'

const CONFIG: Record<
  ProjectStatus,
  { label: string; wrapperClass: string; dotClass: string }
> = {
  active: {
    label: 'Active',
    wrapperClass: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
    dotClass: 'bg-emerald-400',
  },
  completed: {
    label: 'Completed',
    wrapperClass: 'bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/20',
    dotClass: 'bg-indigo-400',
  },
  archived: {
    label: 'Archived',
    wrapperClass: 'bg-zinc-500/10 text-zinc-400 ring-1 ring-zinc-500/20',
    dotClass: 'bg-zinc-500',
  },
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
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
