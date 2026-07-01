export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background">
      {/* Subtle radial glow in the center — gives depth without being distracting */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, hsl(243 75% 59% / 0.06), transparent)',
        }}
      />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  )
}
