'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FolderKanban, Plus } from 'lucide-react'
import { projects as projectsApi } from '@/lib/api'
import type { ProjectStatus } from '@/types/api'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectCardSkeleton } from '@/components/projects/ProjectCardSkeleton'
import { NewProjectSheet } from '@/components/projects/NewProjectSheet'
import { cn } from '@/lib/utils'

// ── Filter type ───────────────────────────────────────────────────────────────
type FilterValue = ProjectStatus | 'all'

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all',       label: 'All'       },
  { value: 'active',    label: 'Active'    },
  { value: 'completed', label: 'Completed' },
  { value: 'archived',  label: 'Archived'  },
]

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ProjectsPage() {
  const [filter, setFilter] = useState<FilterValue>('all')

  // ── Projects query ────────────────────────────────────────────────────────
  // Each filter value is its own cache key so switching tabs is instant on revisit.
  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['projects', filter],
    queryFn: () =>
      projectsApi.list(filter !== 'all' ? { status: filter } : undefined),
  })

  const projectList = projectsData?.items ?? []
  const isEmpty = !isLoading && projectList.length === 0

  return (
    <div className="animate-fade-up space-y-6">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {projectsData
              ? `${projectsData.total} project${projectsData.total !== 1 ? 's' : ''} in your workspace`
              : "Manage and track your team’s work"}
          </p>
        </div>

        <NewProjectSheet />
      </div>

      {/* ── Status filter pills ───────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-border/40 pb-4">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-[13px] font-medium',
              'transition-colors duration-150',
              filter === f.value
                ? 'bg-black/[0.06] text-foreground'
                : 'text-muted-foreground hover:bg-black/[0.03] hover:text-foreground/70',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Content area ──────────────────────────────────────────────────── */}
      {isLoading ? (
        // Skeleton grid — same card shape as real cards
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projectList.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}

          {/* Ghost "add" card at the end of the grid */}
          <NewProjectSheet
            trigger={
              <button
                type="button"
                className={cn(
                  'flex min-h-[200px] cursor-pointer flex-col items-center justify-center gap-3',
                  'rounded-xl border border-dashed border-border/50',
                  'transition-all duration-200',
                  'hover:border-primary/30 hover:bg-primary/[0.015] hover:text-primary/60',
                  'text-muted-foreground/30',
                )}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current">
                  <Plus className="h-4 w-4" />
                </span>
                <span className="text-[13px] font-medium">New project</span>
              </button>
            }
          />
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
          'bg-black/[0.02] ring-1 ring-border',
        )}
      >
        <FolderKanban className="h-7 w-7 text-muted-foreground/30" />
      </div>

      <h3 className="text-[15px] font-semibold text-foreground">
        No projects yet
      </h3>
      <p className="mt-1.5 max-w-[280px] text-sm text-muted-foreground">
        Create your first project to start organizing your team's work.
      </p>

      <div className="mt-6">
        <NewProjectSheet />
      </div>
    </div>
  )
}
