'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cn, formatRelativeDate } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StatusBadge } from './StatusBadge'
import { EditProjectSheet } from './EditProjectSheet'
import { projects as projectsApi } from '@/lib/api'
import type { ProjectResponse } from '@/types/api'

interface ProjectCardProps {
  project: ProjectResponse
}

export function ProjectCard({ project }: ProjectCardProps) {
  // Server-computed counts — always in sync with the board, no client-side join
  const total = project.total_tasks
  const done = project.completed_tasks
  const progress = total > 0 ? Math.round((done / total) * 100) : 0

  const [editOpen, setEditOpen] = useState(false)
  const qc = useQueryClient()

  const deleteProject = useMutation({
    mutationFn: () => projectsApi.delete(project.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      // The project's tasks are cascade-deleted with it
      qc.invalidateQueries({ queryKey: ['tasks'] })
      qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
    },
  })

  return (
    <>
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        'group relative flex flex-col gap-4 rounded-xl p-5',
        'card-surface',
        // Micro-interaction: lift card on hover
        'transition-all duration-200 ease-out',
        'hover:-translate-y-[2px] hover:shadow-card-hover',
      )}
    >
      {/* ── Top row: status badge + options button ────────────────────────── */}
      <div className="flex items-center justify-between">
        <StatusBadge status={project.status} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-md',
                'text-transparent transition-all duration-150',
                'hover:bg-black/[0.05] hover:text-muted-foreground',
                // Only show on card hover
                'group-hover:text-muted-foreground/40',
                'data-[state=open]:bg-black/[0.05] data-[state=open]:text-muted-foreground',
              )}
              aria-label="Project options"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            onClick={(e) => e.stopPropagation()}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                setEditOpen(true)
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Project
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={(e) => {
                e.preventDefault()
                deleteProject.mutate()
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Project name + description ────────────────────────────────────── */}
      <div className="flex min-h-[52px] flex-col gap-1">
        <h3 className="text-[15px] font-semibold leading-snug text-foreground">
          {project.name}
        </h3>

        {project.description ? (
          <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        ) : (
          <p className="text-[13px] italic text-muted-foreground/30">
            No description
          </p>
        )}
      </div>

      {/* ── Task progress ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-1.5">
        <Progress value={progress} />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground/50">
            {total > 0
              ? `${done} of ${total} task${total !== 1 ? 's' : ''} done`
              : 'No tasks yet'}
          </span>
          {total > 0 && (
            <span
              className={cn(
                'text-[11px] font-medium tabular-nums',
                progress === 100 ? 'text-emerald-700' : 'text-muted-foreground/60',
              )}
            >
              {progress}%
            </span>
          )}
        </div>
      </div>

      {/* ── Footer: avatar + relative date ───────────────────────────────── */}
      <div className="flex items-center gap-2 border-t border-border/40 pt-3">
        {/* Generic avatar dot — Phase 3 replaces with real owner avatar */}
        <span
          className={cn(
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full',
            'bg-primary/10 text-[9px] font-semibold text-primary',
          )}
          aria-hidden
        >
          P
        </span>

        <span className="text-[11px] text-muted-foreground/50">
          Updated {formatRelativeDate(project.updated_at)}
        </span>

        {/* Completion check for 100% projects */}
        {progress === 100 && (
          <span className="ml-auto text-[11px] font-medium text-emerald-700">
            ✓ Done
          </span>
        )}
      </div>
    </Link>

    <EditProjectSheet project={project} open={editOpen} onOpenChange={setEditOpen} />
    </>
  )
}
