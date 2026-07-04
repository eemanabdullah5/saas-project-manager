'use client'

import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, FolderKanban, ListTodo } from 'lucide-react'
import { dashboard as dashboardApi } from '@/lib/api'
import { StatCard } from '@/components/dashboard/StatCard'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => dashboardApi.summary(),
  })

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Home
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your workspace at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading || !data ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={cn('flex flex-col gap-4 rounded-xl p-5', 'card-surface')}>
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="flex flex-col gap-2">
                <div className="skeleton h-7 w-12 rounded-md" />
                <div className="skeleton h-4 w-28 rounded-md" />
              </div>
            </div>
          ))
        ) : (
          <>
            <StatCard icon={FolderKanban} label="Active projects" value={data.active_projects} />
            <StatCard icon={ListTodo} label="Tasks assigned to you" value={data.total_tasks_assigned} />
            <StatCard icon={CheckCircle2} label="Completed tasks" value={data.completed_tasks} />
          </>
        )}
      </div>
    </div>
  )
}
