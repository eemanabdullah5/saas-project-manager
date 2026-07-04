'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Cloud,
  Layers,
  Lock,
  MessageCircle,
  Puzzle,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const mockupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      const el = mockupRef.current
      if (!el) return
      const x = (window.innerWidth / 2 - e.pageX) / 60
      const y = (window.innerHeight / 2 - e.pageY) / 60
      el.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg)`
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="bg-background text-foreground">
      {/* ── Nav ─────────────────────────────────────────────────────────────── */}
      <nav
        className={cn(
          'fixed top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md',
          'transition-shadow duration-200',
          scrolled && 'shadow-card-hover',
        )}
      >
        <div className="mx-auto flex h-16 max-w-screen-xl items-center justify-between px-6 lg:px-10">
          <span className="text-lg font-semibold tracking-tight text-foreground">pace</span>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Pricing
            </a>
            <a href="#changelog" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Changelog
            </a>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link
              href="/register"
              className={cn(
                'rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground',
                'transition-all duration-150 hover:brightness-110 active:scale-[0.98]',
              )}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-16">
        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden pb-12 pt-24">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[12px] font-medium text-primary">
              <Zap className="h-3.5 w-3.5" aria-hidden />
              New: Multi-workspace integration
            </div>

            <h1 className="mx-auto max-w-4xl text-[40px] font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Project management <span className="text-primary">at your own pace.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              The minimalist tool for high-performance teams. Organize tasks, manage deadlines, and align your
              workspace without the unnecessary noise.
            </p>

            <div className="mb-20 mt-10 flex flex-col items-center justify-center gap-4 md:flex-row">
              <Link
                href="/register"
                className={cn(
                  'flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-[15px] font-semibold text-primary-foreground',
                  'transition-all duration-150 hover:brightness-110 active:scale-[0.98]',
                )}
              >
                Start for free
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <button
                type="button"
                className={cn(
                  'flex items-center gap-2 rounded-full border border-border px-8 py-4 text-[15px] font-semibold text-foreground',
                  'transition-colors duration-150 hover:bg-muted',
                )}
              >
                Book a demo
              </button>
            </div>

            {/* ── Browser frame mockup ──────────────────────────────────── */}
            <div className="relative mx-auto max-w-6xl" style={{ perspective: '1000px' }}>
              <div
                ref={mockupRef}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-panel transition-transform duration-200"
              >
                {/* Browser chrome */}
                <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-border" />
                    <div className="h-2.5 w-2.5 rounded-full bg-border" />
                    <div className="h-2.5 w-2.5 rounded-full bg-border" />
                  </div>
                  <div className="mx-4 max-w-md flex-1">
                    <div className="flex h-6 items-center gap-1.5 rounded border border-border/60 bg-card px-3">
                      <Lock className="h-3 w-3 text-muted-foreground/50" aria-hidden />
                      <span className="text-[11px] text-muted-foreground/60">
                        app.pace.dev/workspace/development
                      </span>
                    </div>
                  </div>
                  <div className="h-6 w-6 shrink-0 rounded-full bg-primary/20" />
                </div>

                {/* Kanban mockup */}
                <div className="min-h-[500px] bg-card p-8">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {/* To Do */}
                    <div className="space-y-4">
                      <div className="mb-2 flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" aria-hidden />
                          To Do
                        </span>
                        <span className="rounded px-1.5 py-0.5 text-[11px] tabular-nums text-muted-foreground/70">2</span>
                      </div>
                      <div className="space-y-2 rounded-lg border border-border bg-card p-4">
                        <div className="h-2 w-12 rounded bg-primary/15" />
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="h-3 w-2/3 rounded bg-muted" />
                      </div>
                      <div className="space-y-2 rounded-lg border border-border bg-card p-4">
                        <div className="h-2 w-16 rounded bg-orange-500/15" />
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="h-3 w-1/2 rounded bg-muted" />
                      </div>
                    </div>

                    {/* In Progress */}
                    <div className="space-y-4">
                      <div className="mb-2 flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-blue-700">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" aria-hidden />
                          In Progress
                        </span>
                        <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[11px] tabular-nums text-blue-700">2</span>
                      </div>
                      <div className="space-y-2 rounded-lg border border-primary/40 bg-card p-4 shadow-card-hover ring-1 ring-primary/10">
                        <div className="h-2 w-14 rounded bg-primary/25" />
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex -space-x-2">
                            <div className="h-6 w-6 rounded-full border-2 border-card bg-secondary" />
                            <div className="h-6 w-6 rounded-full border-2 border-card bg-primary/20" />
                          </div>
                          <MessageCircle className="h-4 w-4 text-muted-foreground/50" aria-hidden />
                        </div>
                      </div>
                      <div className="space-y-2 rounded-lg border border-border bg-card p-4">
                        <div className="h-2 w-10 rounded bg-secondary" />
                        <div className="h-3 w-full rounded bg-muted" />
                      </div>
                    </div>

                    {/* Done */}
                    <div className="space-y-4">
                      <div className="mb-2 flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-emerald-700">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                          Done
                        </span>
                        <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] tabular-nums text-emerald-700">1</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/60 p-3 opacity-60">
                        <div className="h-3 w-1/2 rounded bg-border" />
                        <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-primary" aria-hidden />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Features (bento grid) ──────────────────────────────────────── */}
        <section className="bg-card py-24" id="features">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-16 text-center">
              <h2 className="text-[32px] font-semibold tracking-tight text-foreground">Built for clarity.</h2>
              <p className="mt-2 text-muted-foreground">No clutter. No bloat. Just the tools you need to ship.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Card A — Lightning Fast Boards */}
              <div
                className={cn(
                  'col-span-1 flex h-[400px] flex-col justify-between rounded-xl border border-border p-8 md:col-span-2',
                  'transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover',
                )}
              >
                <div>
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Zap className="h-5 w-5 text-primary" aria-hidden />
                  </div>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">Lightning Fast Boards</h3>
                  <p className="max-w-sm text-[14px] leading-relaxed text-muted-foreground">
                    Keyboard-first design. Move tasks across lanes in milliseconds with global shortcuts.
                  </p>
                </div>
                <div className="mt-8 flex gap-3 overflow-hidden opacity-50">
                  <div className="h-20 w-32 shrink-0 rounded border border-border bg-muted" />
                  <div className="h-20 w-32 shrink-0 rounded border border-border bg-muted" />
                  <div className="h-20 w-32 shrink-0 rounded border border-primary/20 bg-primary/10" />
                </div>
              </div>

              {/* Card B — Smart Due Dates */}
              <div
                className={cn(
                  'flex h-[400px] flex-col justify-between rounded-xl border border-border p-8',
                  'transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover',
                )}
              >
                <div>
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-orange-500/10">
                    <Calendar className="h-5 w-5 text-orange-600" aria-hidden />
                  </div>
                  <h3 className="mb-3 text-xl font-semibold text-foreground">Smart Due Dates</h3>
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    Intelligent scheduling that understands your team&apos;s velocity and avoids burnout.
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-6">
                  <div className="flex items-center gap-2 text-foreground">
                    <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden />
                    <span className="text-[12px] font-medium">Next Monday</span>
                  </div>
                  <div className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                </div>
              </div>

              {/* Card C — Contextual Workspaces */}
              <div
                className={cn(
                  'flex h-[400px] flex-col rounded-xl border border-border p-8',
                  'transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover',
                )}
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                  <Layers className="h-5 w-5 text-foreground/70" aria-hidden />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">Contextual Workspaces</h3>
                <p className="mb-8 text-[14px] leading-relaxed text-muted-foreground">
                  Separate your marketing from your engineering while keeping the global overview.
                </p>
                <div className="mt-auto grid grid-cols-2 gap-2">
                  <div className="flex h-10 items-center gap-2 rounded border border-border bg-background px-3">
                    <div className="h-2 w-2 rounded bg-primary" />
                    <span className="text-[11px] font-semibold text-foreground">Marketing</span>
                  </div>
                  <div className="flex h-10 items-center gap-2 rounded border border-border bg-background px-3">
                    <div className="h-2 w-2 rounded bg-orange-500" />
                    <span className="text-[11px] font-semibold text-foreground">Product</span>
                  </div>
                </div>
              </div>

              {/* Card D — Seamless Integration */}
              <div
                className={cn(
                  'col-span-1 flex h-[400px] items-center gap-8 rounded-xl border border-border p-8 md:col-span-2',
                  'transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover',
                )}
              >
                <div className="flex-1">
                  <h3 className="mb-3 text-xl font-semibold text-foreground">Seamless Integration</h3>
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    pace connects with the tools you already love. GitHub, Slack, and Figma sync in real-time.
                  </p>
                  <div className="mt-8 flex gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-card">
                      <Puzzle className="h-4 w-4 text-muted-foreground" aria-hidden />
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-card">
                      <Terminal className="h-4 w-4 text-muted-foreground" aria-hidden />
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-card">
                      <Cloud className="h-4 w-4 text-muted-foreground" aria-hidden />
                    </div>
                  </div>
                </div>

                <div className="relative hidden h-full w-1/3 overflow-hidden rounded-lg lg:block">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
                  <div className="space-y-3 p-4">
                    <div className="flex h-12 items-center gap-3 rounded-lg border border-border bg-card px-4 shadow-card">
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-foreground text-[10px] text-background">
                        G
                      </div>
                      <div className="h-2 flex-1 rounded bg-muted" />
                    </div>
                    <div className="flex h-12 translate-x-4 items-center gap-3 rounded-lg border border-border bg-card px-4 shadow-card">
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-orange-500 text-[10px] text-white">
                        F
                      </div>
                      <div className="h-2 flex-1 rounded bg-muted" />
                    </div>
                    <div className="flex h-12 translate-x-8 items-center gap-3 rounded-lg border border-border bg-card px-4 shadow-card">
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-[10px] text-primary-foreground">
                        S
                      </div>
                      <div className="h-2 flex-1 rounded bg-muted" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Pricing / conversion ────────────────────────────────────────── */}
        <section className="bg-background py-24" id="pricing">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <div className="mb-6 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-[12px] font-semibold text-primary">
              Free while in Beta
            </div>
            <h2 className="mb-6 text-[36px] font-semibold tracking-tight text-foreground sm:text-[48px]">
              Join the early access cohort.
            </h2>
            <p className="mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Help us shape the future of project management. Sign up today and get all premium features free for
              life. No credit card required.
            </p>
            <div className="flex flex-col items-center gap-6">
              <Link
                href="/register"
                className={cn(
                  'rounded-full bg-primary px-12 py-5 text-[15px] font-semibold text-primary-foreground shadow-panel',
                  'transition-all duration-150 hover:brightness-110 active:scale-[0.98]',
                )}
              >
                Start for free
              </Link>
              <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
                Secured with AES-256 encryption
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border/60 bg-background py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-6 md:flex-row">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <span className="text-lg font-semibold tracking-tight text-foreground">pace</span>
            <p className="text-[13px] text-muted-foreground">© 2026 pace. All rights reserved.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-8">
            <a href="#" className="text-[13px] text-muted-foreground transition-colors hover:text-primary">
              Privacy Policy
            </a>
            <a href="#" className="text-[13px] text-muted-foreground transition-colors hover:text-primary">
              Terms of Service
            </a>
            <a href="#" className="text-[13px] text-muted-foreground transition-colors hover:text-primary">
              Twitter
            </a>
            <a href="#" className="text-[13px] text-muted-foreground transition-colors hover:text-primary">
              GitHub
            </a>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
              All Systems Operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
