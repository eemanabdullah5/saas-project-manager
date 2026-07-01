import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number
}

export function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className={cn('flex flex-col gap-4 rounded-xl p-5', 'card-surface')}>
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-full',
          'bg-indigo-500/20 text-indigo-300',
        )}
        aria-hidden
      >
        <Icon className="h-4 w-4" />
      </span>

      <div className="flex flex-col gap-1">
        <span className="text-2xl font-semibold tabular-nums text-foreground">
          {value}
        </span>
        <span className="text-[13px] text-muted-foreground">{label}</span>
      </div>
    </div>
  )
}
