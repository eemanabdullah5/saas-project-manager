import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cn } from '@/lib/utils'

interface ProgressProps {
  value?: number
  className?: string
  indicatorClassName?: string
}

export function Progress({ value = 0, className, indicatorClassName }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <ProgressPrimitive.Root
      value={clamped}
      className={cn(
        'relative h-1 w-full overflow-hidden rounded-full bg-white/[0.06]',
        className,
      )}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full rounded-full',
          'bg-gradient-to-r from-indigo-500 to-violet-500',
          'transition-all duration-700 ease-out',
          indicatorClassName,
        )}
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}
