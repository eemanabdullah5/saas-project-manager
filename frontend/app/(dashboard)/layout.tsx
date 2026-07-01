'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/providers/AuthProvider'
import { Sidebar } from '@/components/sidebar/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !token) {
      router.replace('/login')
    }
  }, [token, isLoading, router])

  // ── Loading state — full-screen spinner while token hydrates from localStorage
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <span
          className="h-7 w-7 animate-spin-slow rounded-full border-2 border-primary/20 border-t-primary"
          aria-label="Loading"
        />
      </div>
    )
  }

  // After hydration: if no token, the router.replace above will fire.
  // Return null to avoid a flash of the authenticated shell.
  if (!token) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />

      {/* ── Main content area ──────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {/*
            Constrain max width on very wide screens but keep content
            left-aligned rather than centered — more app-like, less blog-like.
          */}
          <div className="mx-auto max-w-screen-xl px-6 py-8 lg:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
