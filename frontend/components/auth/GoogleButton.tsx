'use client'

import { useEffect, useRef } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { ApiError } from '@/lib/api'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
        }
      }
    }
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
const SCRIPT_ID = 'google-identity-services'

/** Official "Continue with Google" button, rendered via Google Identity Services. */
export function GoogleButton({ onError }: { onError?: (message: string) => void }) {
  const { signInWithGoogle } = useAuth()
  const buttonRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !buttonRef.current) return
    let cancelled = false

    function render() {
      if (cancelled || !window.google || !buttonRef.current) return
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          try {
            await signInWithGoogle(response.credential)
          } catch (err) {
            onError?.(err instanceof ApiError ? err.message : 'Google sign-in failed')
          }
        },
      })
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 320,
      })
    }

    if (document.getElementById(SCRIPT_ID)) {
      render()
    } else {
      const script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.onload = render
      document.head.appendChild(script)
    }

    return () => {
      cancelled = true
    }
  }, [onError, signInWithGoogle])

  if (!GOOGLE_CLIENT_ID) return null

  return <div ref={buttonRef} className="flex w-full justify-center [&>div]:!w-full" />
}
