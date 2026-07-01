import { redirect } from 'next/navigation'

// Root hits the dashboard shell; the auth guard in (dashboard)/layout.tsx
// redirects to /login if no token is present.
export default function RootPage() {
  redirect('/dashboard')
}
