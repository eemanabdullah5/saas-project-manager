'use client'

import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useMutation, useQueryClient }  from '@tanstack/react-query'
import { tasks as tasksApi }            from '@/lib/api'
import { EditTaskSheet }                from '@/components/tasks/EditTaskSheet'
import type { TaskListResponse, TaskResponse, TaskStatus } from '@/types/api'
import { KanbanColumn } from './KanbanColumn'
import { KanbanCard }   from './KanbanCard'

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'todo',        label: 'Todo'        },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review',   label: 'In Review'   },
  { id: 'done',        label: 'Done'        },
]

const COLUMN_IDS = new Set<string>(COLUMNS.map((c) => c.id))

interface KanbanBoardProps {
  tasks: TaskResponse[]
  projectId: string
}

export function KanbanBoard({ tasks, projectId }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [editingTask, setEditingTask] = useState<TaskResponse | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const qc = useQueryClient()

  function openTask(task: TaskResponse) {
    setEditingTask(task)
    setEditOpen(true)
  }

  // ── 8px drag distance prevents accidental drags when clicking buttons ────
  const sensors = useSensors(
    useSensor(PointerSensor,  { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // ── Status update — optimistic: card moves instantly, rolls back on error ─
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      tasksApi.update(id, { status }),

    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['tasks', projectId] })
      const snapshot = qc.getQueryData<TaskListResponse>(['tasks', projectId])

      qc.setQueryData<TaskListResponse>(['tasks', projectId], (old) =>
        old
          ? { ...old, items: old.items.map((t) => (t.id === id ? { ...t, status } : t)) }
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

  // ── Optimistic delete ─────────────────────────────────────────────────────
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

  // ── DnD handlers ──────────────────────────────────────────────────────────

  function onDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string)
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over) return

    const taskId  = active.id as string
    const overId  = over.id  as string
    const task    = tasks.find((t) => t.id === taskId)
    if (!task) return

    // `over` can be a column droppable OR another task card — resolve to a column
    const newStatus: TaskStatus = COLUMN_IDS.has(overId)
      ? (overId as TaskStatus)
      : (tasks.find((t) => t.id === overId)?.status ?? task.status)

    if (newStatus !== task.status) {
      updateStatus.mutate({ id: taskId, status: newStatus })
    }
  }

  // ── Group tasks by column ─────────────────────────────────────────────────
  const grouped = COLUMNS.reduce<Record<TaskStatus, TaskResponse[]>>(
    (acc, col) => ({ ...acc, [col.id]: tasks.filter((t) => t.status === col.id) }),
    {} as Record<TaskStatus, TaskResponse[]>,
  )

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      {/* Horizontal scroll strip — columns sit side-by-side */}
      <div className="flex h-full gap-4 overflow-x-auto pb-6">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            label={col.label}
            tasks={grouped[col.id]}
            projectId={projectId}
            onDelete={(id) => deleteTask.mutate(id)}
            onOpen={openTask}
          />
        ))}
      </div>

      {/* Floating ghost card that follows the cursor during a drag */}
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
        {activeTask && <KanbanCard task={activeTask} isDragging />}
      </DragOverlay>

      {editingTask && (
        <EditTaskSheet
          task={editingTask}
          projectId={projectId}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}
    </DndContext>
  )
}
