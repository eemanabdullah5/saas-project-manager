'use client'

import { useMutation } from '@tanstack/react-query'
import ReactMarkdown from 'react-markdown'
import { CheckCircle2, Sparkles, Users } from 'lucide-react'
import { ai as aiApi, ApiError } from '@/lib/api'
import { cn, getInitials } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import type { ProjectResponse, TaskResponse, TeamResponse } from '@/types/api'

interface ProjectOverviewViewProps {
  project: ProjectResponse
  tasks: TaskResponse[]
  team?: TeamResponse | null
  teamLoading?: boolean
}

export function ProjectOverviewView({ project, tasks, team, teamLoading }: ProjectOverviewViewProps) {
  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const inReview = tasks.filter((t) => t.status === 'in_review').length
  const todo = tasks.filter((t) => t.status === 'todo').length
  const progress = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="h-full overflow-y-auto pb-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

        {/* ── AI status report ────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <AIStatusReport project={project} tasks={tasks} />
        </div>

        {/* ── Description ─────────────────────────────────────────────── */}
        <div className="card-surface p-5 lg:col-span-2">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground/60">
            Description
          </h3>
          {project.description ? (
            <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">
              {project.description}
            </p>
          ) : (
            <p className="mt-2 text-[13px] italic text-muted-foreground/40">
              No description provided.
            </p>
          )}
        </div>

        {/* ── Team members ────────────────────────────────────────────── */}
        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-muted-foreground/50" />
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground/60">
              Team
            </h3>
          </div>

          {teamLoading ? (
            <div className="mt-4 space-y-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-8 w-full rounded-md" />
              ))}
            </div>
          ) : team && team.members.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {team.members.map((member) => (
                <li key={member.id} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                      'bg-primary/10 text-[11px] font-semibold text-primary ring-1 ring-primary/20',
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
            </ul>
          ) : (
            <p className="mt-3 text-[13px] italic text-muted-foreground/40">
              No team assigned to this project.
            </p>
          )}
        </div>

        {/* ── Task completion summary ─────────────────────────────────── */}
        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground/50" />
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground/60">
              Progress
            </h3>
          </div>

          {total > 0 ? (
            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-muted-foreground/60">
                    {done} of {total} tasks done
                  </span>
                  <span className="text-[12px] font-semibold tabular-nums text-foreground">
                    {progress}%
                  </span>
                </div>
                <Progress value={progress} />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <StatChip label="To Do" count={todo} dot="bg-zinc-400" />
                <StatChip label="In Progress" count={inProgress} dot="bg-blue-500" />
                <StatChip label="In Review" count={inReview} dot="bg-amber-500" />
                <StatChip label="Done" count={done} dot="bg-emerald-500" />
              </div>
            </div>
          ) : (
            <p className="mt-3 text-[13px] italic text-muted-foreground/40">
              No tasks yet.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── AI status report card ─────────────────────────────────────────────────────
function AIStatusReport({ project, tasks }: { project: ProjectResponse; tasks: TaskResponse[] }) {
  const {
    mutate: generate,
    data,
    error,
    isPending,
  } = useMutation({
    mutationFn: () => {
      const columnCounts = tasks.reduce<Record<string, number>>(
        (acc, t) => ({ ...acc, [t.status]: (acc[t.status] ?? 0) + 1 }),
        {},
      )
      return aiApi.summary({
        project_name: project.name,
        project_description: project.description,
        column_counts: columnCounts,
        tasks: tasks
          .filter((t) => t.status !== 'done')
          .slice(0, 200)
          .map((t) => ({
            title: t.title,
            status: t.status,
            priority: t.priority,
            due_date: t.due_date,
          })),
      })
    },
  })

  return (
    <div className="card-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-muted-foreground/60">
            AI Status Report
          </h3>
        </div>

        <button
          type="button"
          onClick={() => generate()}
          disabled={isPending}
          className={cn(
            'flex items-center gap-2 rounded-full bg-primary px-4 py-2',
            'text-[13px] font-semibold text-primary-foreground',
            'transition-all duration-150 hover:brightness-110 active:scale-[0.98]',
            'disabled:cursor-not-allowed disabled:opacity-60',
          )}
        >
          {isPending ? (
            <>
              <span
                className="h-3.5 w-3.5 animate-spin-slow rounded-full border-2 border-primary-foreground/25 border-t-primary-foreground"
                aria-hidden
              />
              Analyzing…
            </>
          ) : (
            <>✨ {data ? 'Regenerate AI Status Report' : 'Generate AI Status Report'}</>
          )}
        </button>
      </div>

      {isPending ? (
        <div className="mt-5 space-y-2.5" aria-label="Generating report">
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-3.5 w-full rounded" />
          <div className="skeleton h-3.5 w-11/12 rounded" />
          <div className="skeleton h-4 w-40 rounded mt-4" />
          <div className="skeleton h-3.5 w-full rounded" />
          <div className="skeleton h-3.5 w-2/3 rounded" />
        </div>
      ) : error ? (
        <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2.5 text-[13px] text-destructive ring-1 ring-destructive/20">
          {error instanceof ApiError ? error.message : 'Failed to generate the report.'}
        </p>
      ) : data ? (
        <div className="mt-4 animate-fade-up border-t border-border/40 pt-4">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h4 className="mb-1.5 mt-4 text-[13px] font-semibold text-foreground first:mt-0">{children}</h4>
              ),
              h2: ({ children }) => (
                <h4 className="mb-1.5 mt-4 text-[13px] font-semibold text-foreground first:mt-0">{children}</h4>
              ),
              h3: ({ children }) => (
                <h4 className="mb-1.5 mt-4 text-[13px] font-semibold text-foreground first:mt-0">{children}</h4>
              ),
              p: ({ children }) => (
                <p className="mb-2 text-[13px] leading-relaxed text-foreground/80">{children}</p>
              ),
              ul: ({ children }) => <ul className="mb-2 space-y-1 pl-1">{children}</ul>,
              ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-5">{children}</ol>,
              li: ({ children }) => (
                <li className="flex gap-2 text-[13px] leading-relaxed text-foreground/80">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-primary/60" aria-hidden />
                  <span className="min-w-0">{children}</span>
                </li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-foreground">{children}</strong>
              ),
            }}
          >
            {data.summary}
          </ReactMarkdown>
          <p className="mt-3 text-[10px] uppercase tracking-widest text-muted-foreground/40">
            Generated by {data.model}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-[13px] italic text-muted-foreground/40">
          Get an executive health summary of this project&apos;s progress, risks, and next steps.
        </p>
      )}
    </div>
  )
}

function StatChip({ label, count, dot }: { label: string; count: number; dot: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-black/[0.02] px-2.5 py-2">
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dot)} aria-hidden />
      <span className="flex-1 text-[12px] text-muted-foreground/70">{label}</span>
      <span className="text-[12px] font-semibold tabular-nums text-foreground">{count}</span>
    </div>
  )
}
