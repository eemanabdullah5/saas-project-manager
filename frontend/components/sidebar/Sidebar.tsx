'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bell,
  CheckSquare2,
  Command,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { TenantSwitcher } from './TenantSwitcher'
import { useAuth } from '@/providers/AuthProvider'
import { useDeadlineAlerts } from '@/hooks/useDeadlineAlerts'

// ── Navigation structure ──────────────────────────────────────────────────────

const NAV = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Home' },
      { href: '/projects', icon: FolderKanban, label: 'Projects' },
      { href: '/tasks', icon: CheckSquare2, label: 'My Tasks' },
      { href: '/team', icon: Users, label: 'Team' },
    ],
  },
  {
    label: 'Manage',
    items: [
      { href: '/notifications', icon: Bell, label: 'Notifications' },
      { href: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
]

// ── Component ─────────────────────────────────────────────────────────────────

export function Sidebar() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()
  const deadlineAlerts = useDeadlineAlerts()

  return (
    <aside
      className={cn(
        'flex h-screen w-[240px] shrink-0 flex-col',
        'bg-sidebar border-r border-sidebar-border',
        'animate-slide-in-from-left',
      )}
    >
      {/* ── Brand ─────────────────────────────────────────────────────────── */}
      <div className="flex h-11 shrink-0 items-center px-4 pt-2">
        <span className="text-[15px] font-semibold lowercase tracking-tight text-foreground">
          pace
        </span>
      </div>

      {/* ── Org switcher ──────────────────────────────────────────────────── */}
      <div className="flex h-[52px] shrink-0 items-center border-b border-sidebar-border px-3">
        <TenantSwitcher />
      </div>

      {/* ── Command search trigger ────────────────────────────────────────── */}
      <div className="shrink-0 px-2 pt-3 pb-1.5">
        <button
          className={cn(
            'group flex w-full items-center gap-2 rounded-md px-3 py-1.5',
            'text-[13px] text-sidebar-foreground',
            'transition-colors duration-150',
            'hover:bg-black/[0.03] hover:text-foreground',
          )}
          // TODO: wire to a command palette (cmdk) in Phase 2
          onClick={() => {}}
          aria-label="Open search"
        >
          <Command className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden />
          <span className="flex-1 text-left opacity-50">Search...</span>
          <kbd
            className={cn(
              'hidden items-center gap-0.5 rounded border border-border',
              'bg-muted px-1.5 py-0.5 text-[10px] font-medium',
              'text-muted-foreground sm:flex',
            )}
          >
            <span className="text-[11px]">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* ── Nav sections ──────────────────────────────────────────────────── */}
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-2 py-3">
        {NAV.map((section) => (
          <div key={section.label}>
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/40">
              {section.label}
            </p>

            <ul className="space-y-px">
              {section.items.map((item) => {
                // Active if exact match or sub-path (e.g. /projects/[id])
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'))

                const hasDeadlineAlerts = item.href === '/notifications' && deadlineAlerts.length > 0

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'group/item flex items-center gap-2.5 rounded-r-lg px-3 py-1.5',
                        'border-l-2',
                        'text-[13px] font-medium',
                        'transition-colors duration-150',
                        isActive
                          ? 'border-primary bg-secondary text-primary font-semibold'
                          : 'border-transparent text-sidebar-foreground hover:bg-black/[0.03] hover:text-foreground/80',
                      )}
                    >
                      <span className="relative shrink-0">
                        <item.icon
                          className={cn(
                            'h-4 w-4 transition-colors duration-150',
                            isActive
                              ? 'text-primary'
                              : 'text-muted-foreground/70 group-hover/item:text-foreground/60',
                          )}
                          aria-hidden
                        />
                        {hasDeadlineAlerts && (
                          <span
                            className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-sidebar"
                            aria-hidden
                          />
                        )}
                      </span>

                      <span className="flex-1 truncate">{item.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── User area ─────────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-sidebar-border p-2">
        <div className="group flex items-center gap-2.5 rounded-md px-2 py-2">
          {/* Initials avatar */}
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
              'bg-primary/10 text-[11px] font-semibold text-primary',
              'ring-1 ring-primary/20',
            )}
          >
            {user?.full_name ? getInitials(user.full_name) : '–'}
          </span>

          {/* Name + email */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium leading-snug text-foreground">
              {user?.full_name ?? 'Loading…'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user?.email ?? ''}
            </p>
          </div>

          {/* Sign out — visible on hover */}
          <button
            onClick={signOut}
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-md',
              'text-muted-foreground/0 transition-all duration-150',
              'hover:bg-black/[0.05] hover:text-muted-foreground',
              'group-hover:text-muted-foreground/50',
            )}
            aria-label="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
