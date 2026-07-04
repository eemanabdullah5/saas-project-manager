'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { tasks as tasksApi } from '@/lib/api'
import { cn, formatDate } from '@/lib/utils'
import { TaskStatusBadge } from '@/components/tasks/TaskStatusBadge'
import { PriorityBadge } from '@/components/kanban/PriorityBadge'
import { EditTaskSheet } from '@/components/tasks/EditTaskSheet'
import type { TaskListResponse, TaskResponse } from '@/types/api'

interface ProjectListViewProps {
  tasks: TaskResponse[]
  projectId: string
}

export function ProjectListView({ tasks, projectId }: ProjectListViewProps) {
  const [editingTask, setEditingTask] = useState<TaskResponse | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const qc = useQueryClient()

  const deleteTask = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),

    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['tasks', projectId] })
      const snapshot = qc.getQueryData<TaskListResponse>(['tasks', projectId])
      qc.setQueryData<TaskListResponse>(['tasks', projectId], (old) =>
        old
          ? { ...old, items: old.items.filter((t) => t.id !== id), total: old.total - 1 }
          : old,
      )
      return { snapshot }
    },

    onError: (_e, _v, ctx) => {
      if (ctx?.snapshot) qc.setQueryData(['tasks', projectId], ctx.snapshot)
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['tasks', projectId] })
      qc.invalidateQueries({ queryKey: ['tasks', 'mine'] })
      qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['project', projectId] })
    },
  })

  function openTask(task: TaskResponse) {
    setEditingTask(task)
    setEditOpen(true)
  }

  if (tasks.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center py-24 text-center">
        <p className="text-[13px] text-muted-foreground/50">No tasks yet.</p>
      </div>
    )
  }

  return (
    <>
      <div className="card-surface h-full overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-border/60">
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Title
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Status
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Priority
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Due Date
              </th>
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr
                key={task.id}
                onClick={() => openTask(task)}
                className={cn(
                  'cursor-pointer border-b border-border/40 last:border-b-0',
                  'transition-colors duration-150 hover:bg-black/[0.02]',
                )}
              >
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'text-[13px] font-medium text-foreground',
                      task.status === 'done' && 'text-muted-foreground/50 line-through',
                    )}
                  >
                    {task.title}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <TaskStatusBadge status={task.status} />
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-3 text-[12px] text-muted-foreground/60">
                  {task.due_date ? formatDate(task.due_date) : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteTask.mutate(task.id)
                    }}
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-md',
                      'text-muted-foreground/30 transition-all duration-150',
                      'hover:bg-destructive/10 hover:text-destructive',
                    )}
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingTask && (
        <EditTaskSheet
          task={editingTask}
          projectId={projectId}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}
    </>
  )
}
