import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium',
  {
    variants: {
      variant: {
        default:  'bg-secondary/80 text-secondary-foreground',
        outline:  'border border-border/70 text-foreground',
        // Project status
        active:    'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
        completed: 'bg-indigo-500/10  text-indigo-400  ring-1 ring-indigo-500/20',
        archived:  'bg-zinc-500/10   text-zinc-400    ring-1 ring-zinc-500/20',
        // Task priority
        critical: 'bg-red-500/10    text-red-400    ring-1 ring-red-500/20',
        high:     'bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/20',
        medium:   'bg-blue-500/10   text-blue-400   ring-1 ring-blue-500/20',
        low:      'bg-zinc-500/10   text-zinc-400   ring-1 ring-zinc-500/20',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
