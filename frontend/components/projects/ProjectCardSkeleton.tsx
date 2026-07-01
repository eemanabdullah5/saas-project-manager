import { cn } from '@/lib/utils'

export function ProjectCardSkeleton() {
  return (
    <div className={cn('flex flex-col gap-4 rounded-xl p-5', 'card-surface')}>
      {/* Top row */}
      <div className="flex items-center justify-between">
        <div className="skeleton h-[22px] w-16 rounded-full" />
        <div className="skeleton h-5 w-5 rounded-md" />
      </div>

      {/* Title + description */}
      <div className="flex flex-col gap-2">
        <div className="skeleton h-5 w-3/4 rounded-md" />
        <div className="skeleton h-4 w-full rounded-md" />
        <div className="skeleton h-4 w-2/3 rounded-md" />
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-1.5">
        <div className="skeleton h-1 w-full rounded-full" />
        <div className="skeleton h-3 w-28 rounded-md" />
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 border-t border-border/40 pt-3">
        <div className="skeleton h-5 w-5 rounded-full" />
        <div className="skeleton h-3 w-24 rounded-md" />
      </div>
    </div>
  )
}
