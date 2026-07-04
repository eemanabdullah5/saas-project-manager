'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery }             from '@tanstack/react-query'
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react'
import { projects as projectsApi, tasks as tasksApi, teams as teamsApi } from '@/lib/api'
import { KanbanBoard }   from '@/components/kanban/KanbanBoard'
import { StatusBadge }   from '@/components/projects/StatusBadge'
import { ProjectListView }     from '@/components/projects/ProjectListView'
import { ProjectOverviewView } from '@/components/projects/ProjectOverviewView'
import { ProjectTimelineView } from '@/components/projects/ProjectTimelineView'
import { Progress }      from '@/components/ui/progress'
import { TopNavBar, type ProjectTab } from '@/components/layout/TopNavBar'
import { cn, formatDate } from '@/lib/utils'

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [activeTab, setActiveTab] = useState<ProjectTab>('board')

  const { data: project, isLoading: projLoading } = useQuery({
    queryKey: ['project', id],
    queryFn:  () => projectsApi.get(id),
    enabled:  !!id,
  })

  const { data: tasksData, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', id],
    queryFn:  () => tasksApi.list({ project_id: id, limit: 500 }),
    enabled:  !!id,
  })

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ['team', project?.team_id],
    queryFn:  () => teamsApi.get(project!.team_id as string),
    enabled:  !!project?.team_id && activeTab === 'overview',
  })

  const isLoading = projLoading || tasksLoading
  const tasks     = tasksData?.items ?? []

  // ── Stats derived from live task data ─────────────────────────────────────
  const total    = tasks.length
  const done     = tasks.filter((t) => t.status === 'done').length
  const progress = total > 0 ? Math.round((done / total) * 100) : 0

  const priorityCounts = tasks.reduce<Record<string, number>>(
    (acc, t) => ({ ...acc, [t.priority]: (acc[t.priority] ?? 0) + 1 }),
    {},
  )

  if (isLoading) return <BoardSkeleton />

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm text-muted-foreground">Project not found.</p>
        <button
          onClick={() => router.push('/projects')}
          className="mt-4 text-sm text-primary hover:underline"
        >
          ← Back to Projects
        </button>
      </div>
    )
  }

  return (
    /*
      Full-height flex column so the Kanban board fills the remaining space
      without causing the outer layout to scroll vertically.
    */
    <div className="flex h-[calc(100vh-80px)] flex-col gap-5 animate-fade-up">

      {/* ── Top nav bar — bleeds to the edges of the padded content column ── */}
      <div className="-mx-6 -mt-8 shrink-0 lg:-mx-10">
        <TopNavBar
          title={project.name}
          projectId={id}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      {/* ── Project header ──────────────────────────────────────────────── */}
      <div className="shrink-0 space-y-4">

        {/* Back breadcrumb */}
        <button
          onClick={() => router.push('/projects')}
          className={cn(
            'flex items-center gap-1.5 rounded-md px-1 py-0.5 -ml-1',
            'text-[13px] text-muted-foreground/50',
            'transition-colors duration-150 hover:text-foreground/70',
          )}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Projects
        </button>

        {/* Title row */}
        <div className="flex flex-wrap items-start justify-between gap-4">

          {/* Left: name + description + meta */}
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[22px] font-semibold tracking-tight text-foreground leading-tight">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>

            {project.description && (
              <p className="max-w-lg text-sm text-muted-foreground leading-relaxed">
                {project.description}
              </p>
            )}

            <div className="flex items-center gap-3 text-[11px] text-muted-foreground/40">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Created {formatDate(project.created_at)}
              </span>
              {total > 0 && (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {done}/{total} tasks
                </span>
              )}
            </div>
          </div>

          {/* Right: progress ring + priority breakdown */}
          <div className="flex items-center gap-5">

            {/* Priority chips */}
            {total > 0 && (
              <div className="hidden items-center gap-2 sm:flex">
                {(['critical', 'high', 'medium', 'low'] as const)
                  .filter((p) => (priorityCounts[p] ?? 0) > 0)
                  .map((p) => (
                    <PriorityChip key={p} priority={p} count={priorityCounts[p]!} />
                  ))}
              </div>
            )}

            {/* Conic-gradient progress ring */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 56 56">
                {/* Track */}
                <circle
                  cx="28" cy="28" r="22"
                  fill="none"
                  stroke="hsl(220 14% 93%)"
                  strokeWidth="4"
                />
                {/* Fill */}
                <circle
                  cx="28" cy="28" r="22"
                  fill="none"
                  stroke="hsl(221 83% 53%)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 22}`}
                  strokeDashoffset={`${2 * Math.PI * 22 * (1 - progress / 100)}`}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="flex flex-col items-center leading-none">
                <span className="text-[15px] font-bold tabular-nums text-foreground">
                  {progress}
                </span>
                <span className="text-[8px] text-muted-foreground/40 uppercase tracking-wider">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress bar — thin, full width */}
        {total > 0 && (
          <Progress value={progress} className="h-[3px]" />
        )}

        {/* Divider */}
        <div className="border-b border-border/40" />
      </div>

      {/* ── Active view — takes all remaining vertical space ─────────────── */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {activeTab === 'board' && <KanbanBoard tasks={tasks} projectId={id} />}
        {activeTab === 'list' && <ProjectListView tasks={tasks} projectId={id} />}
        {activeTab === 'overview' && (
          <ProjectOverviewView
            project={project}
            tasks={tasks}
            team={team}
            teamLoading={!!project.team_id && teamLoading}
          />
        )}
        {activeTab === 'timeline' && <ProjectTimelineView tasks={tasks} />}
      </div>
    </div>
  )
}

// ── Priority chip (header stat) ───────────────────────────────────────────────
const PRIORITY_CHIP: Record<string, { dot: string; text: string }> = {
  critical: { dot: 'bg-red-500',    text: 'text-red-700'    },
  high:     { dot: 'bg-orange-500', text: 'text-orange-700' },
  medium:   { dot: 'bg-blue-500',   text: 'text-blue-700'   },
  low:      { dot: 'bg-zinc-500',   text: 'text-zinc-600'   },
}

function PriorityChip({ priority, count }: { priority: string; count: number }) {
  const { dot, text } = PRIORITY_CHIP[priority] ?? { dot: 'bg-zinc-500', text: 'text-zinc-600' }
  return (
    <span className={cn('flex items-center gap-1 text-[11px] font-medium', text)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', dot)} aria-hidden />
      {count}
    </span>
  )
}

// ── Loading skeleton ──────────────────────────────────────────────────────────
function BoardSkeleton() {
  return (
    <div className="flex h-[calc(100vh-80px)] flex-col gap-5">
      <div className="shrink-0 space-y-3">
        <div className="skeleton h-4 w-14 rounded" />
        <div className="skeleton h-7 w-56 rounded" />
        <div className="skeleton h-4 w-80 rounded" />
        <div className="skeleton h-[3px] w-full rounded-full" />
        <div className="border-b border-border/40" />
      </div>
      <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-full w-[276px] shrink-0 rounded-xl" />
        ))}
      </div>
    </div>
  )
}
