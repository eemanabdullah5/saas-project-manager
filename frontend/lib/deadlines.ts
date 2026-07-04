import type { TaskResponse } from '@/types/api'

export type DeadlineSeverity = 'overdue' | 'due_soon'

export interface DeadlineAlert {
  id: string
  taskId: string
  title: string
  severity: DeadlineSeverity
  dueDate: string
  message: string
}

const HOUR_MS = 60 * 60 * 1000
const ALERT_WINDOW_HOURS = 48

/**
 * Scans active (not-done) tasks for deadlines that are overdue or approaching
 * within the alert window, so the notification bell can surface them without
 * waiting on a server-side notification to be generated.
 */
export function getDeadlineAlerts(tasks: TaskResponse[], now: Date = new Date()): DeadlineAlert[] {
  const nowMs = now.getTime()

  return tasks
    .filter((task) => task.status !== 'done' && task.due_date)
    .reduce<DeadlineAlert[]>((alerts, task) => {
      const due = new Date(task.due_date as string)
      const hoursUntilDue = (due.getTime() - nowMs) / HOUR_MS
      if (hoursUntilDue > ALERT_WINDOW_HOURS) return alerts

      const severity: DeadlineSeverity = hoursUntilDue < 0 ? 'overdue' : 'due_soon'
      const message =
        severity === 'overdue'
          ? `⚠️ Task "${task.title}" is overdue!`
          : hoursUntilDue <= 24
            ? `⚠️ Task "${task.title}" is due today!`
            : `⚠️ Task "${task.title}" is due tomorrow!`

      alerts.push({
        id: `deadline-${task.id}`,
        taskId: task.id,
        title: task.title,
        severity,
        dueDate: task.due_date as string,
        message,
      })
      return alerts
    }, [])
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
}
