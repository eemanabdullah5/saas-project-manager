'use client'

import { useQuery } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import { teams as teamsApi } from '@/lib/api'
import { cn, getInitials } from '@/lib/utils'

export default function TeamPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: () => teamsApi.list(),
  })

  const teamList = data?.items ?? []
  const isEmpty = !isLoading && teamList.length === 0

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Team
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {data
            ? `${data.total} team${data.total !== 1 ? 's' : ''} in your organization`
            : 'Teams and the people working in your organization'}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="skeleton h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {teamList.map((team) => (
            <div key={team.id} className="card-surface rounded-xl p-5">
              <h3 className="text-[15px] font-semibold text-foreground">{team.name}</h3>
              {team.description && (
                <p className="mt-1 text-[13px] text-muted-foreground">{team.description}</p>
              )}

              <ul className="mt-4 space-y-2">
                {team.members.map((member) => (
                  <li key={member.id} className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                        'bg-indigo-500/20 text-[11px] font-semibold text-indigo-300',
                        'ring-1 ring-indigo-500/30',
                      )}
                    >
                      {getInitials(member.full_name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {member.full_name}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] capitalize text-muted-foreground/60">
                      {member.role}
                    </span>
                  </li>
                ))}
                {team.members.length === 0 && (
                  <li className="text-[13px] text-muted-foreground/50">No members yet</li>
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className={cn(
          'mb-5 flex h-16 w-16 items-center justify-center rounded-2xl',
          'bg-white/[0.03] ring-1 ring-border/60',
        )}
      >
        <Users className="h-7 w-7 text-muted-foreground/30" />
      </div>

      <h3 className="text-[15px] font-semibold text-foreground">No teams yet</h3>
      <p className="mt-1.5 max-w-[280px] text-sm text-muted-foreground">
        Teams help you group members and organize projects. Team creation is coming soon.
      </p>
    </div>
  )
}
