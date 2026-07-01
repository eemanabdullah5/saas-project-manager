'use client'

import { useState } from 'react'
import { Check, ChevronDown, Plus, Search } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/utils'
import { useAuth } from '@/providers/AuthProvider'

// Phase 1: single-org display.
// Phase 2: replace mock list with useQuery(() => api.get('/api/v1/organizations'))
// when the backend gains multi-org membership support.

export function TenantSwitcher() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const orgName = user?.organization_name ?? 'My Organization'
  const initial = orgName.charAt(0).toUpperCase()

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          className={cn(
            'group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5',
            'text-sm font-medium text-foreground',
            'transition-colors duration-150 focus:outline-none',
            'hover:bg-white/[0.05]',
            open && 'bg-white/[0.05]',
          )}
        >
          {/* Gradient org avatar */}
          <span
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px]',
              'bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm',
              'text-[11px] font-bold text-white',
            )}
            aria-hidden
          >
            {initial}
          </span>

          <span className="flex-1 truncate text-left text-[13px]">{orgName}</span>

          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-muted-foreground/60',
              'transition-transform duration-200',
              open && 'rotate-180',
            )}
          />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className={cn(
            'z-50 w-64 origin-top-left rounded-xl border border-border/60 bg-popover p-1',
            'shadow-panel',
            // Radix data-state animations — matches our CSS keyframes
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            'data-[side=bottom]:slide-in-from-top-2',
          )}
        >
          {/* Search input */}
          <div className="relative mb-1 px-1 pt-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground/50"
              aria-hidden
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find organization..."
              className={cn(
                'w-full rounded-md bg-muted/60 py-1.5 pl-7 pr-3',
                'text-[13px] text-foreground placeholder:text-muted-foreground/40',
                'border border-border/40',
                'focus:border-ring/50 focus:outline-none focus:ring-0',
                'transition-colors duration-150',
              )}
            />
          </div>

          <DropdownMenu.Label className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/40">
            Organizations
          </DropdownMenu.Label>

          {/* Active organization */}
          <DropdownMenu.Item
            className={cn(
              'group flex cursor-default select-none items-center gap-3 rounded-lg px-2 py-2',
              'text-sm text-foreground outline-none',
              'transition-colors duration-100',
              'data-[highlighted]:bg-accent',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                'bg-gradient-to-br from-indigo-500 to-violet-600',
                'text-[13px] font-bold text-white shadow-sm',
              )}
            >
              {initial}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-snug">{orgName}</p>
              <p className="truncate text-[11px] capitalize text-muted-foreground">
                {user?.role ?? 'owner'} · Active
              </p>
            </div>

            <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1 mx-1 h-px bg-border/60" />

          {/* Create new — wired in Phase 2 */}
          <DropdownMenu.Item
            className={cn(
              'flex cursor-default select-none items-center gap-3 rounded-lg px-2 py-2',
              'text-[13px] text-muted-foreground outline-none',
              'transition-colors duration-100',
              'data-[highlighted]:bg-accent data-[highlighted]:text-foreground',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                'border border-dashed border-border/80',
              )}
            >
              <Plus className="h-3.5 w-3.5" />
            </span>
            <span>Create organization</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
