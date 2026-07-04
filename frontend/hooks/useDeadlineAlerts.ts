'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { tasks as tasksApi } from '@/lib/api'
import { useAuth } from '@/providers/AuthProvider'
import { getDeadlineAlerts } from '@/lib/deadlines'

/** Active tasks assigned to the current user that are overdue or due within 48h. */
export function useDeadlineAlerts() {
  const { user } = useAuth()

  const { data } = useQuery({
    queryKey: ['tasks', 'mine', 'deadline-alerts', user?.id],
    queryFn: () => tasksApi.me({ limit: 500 }),
    enabled: !!user,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  })

  return useMemo(() => getDeadlineAlerts(data?.items ?? []), [data])
}
