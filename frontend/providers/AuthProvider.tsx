'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { auth, tokenStorage, userStorage } from '@/lib/api'
import type { UserProfile, UserRegisterRequest } from '@/types/api'

interface AuthContextValue {
  user: UserProfile | null
  token: string | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (data: UserRegisterRequest) => Promise<void>
  signInWithGoogle: (idToken: string) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be called inside <AuthProvider>')
  return ctx
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Hydrate from localStorage on mount and refresh user from /me
  useEffect(() => {
    const storedToken = tokenStorage.get()
    const storedUser = userStorage.get()

    if (storedToken) {
      setToken(storedToken)
      if (storedUser) setUser(storedUser)

      // Refresh from backend — requires GET /api/v1/auth/me (see backend notes)
      auth
        .me()
        .then((profile) => {
          setUser(profile)
          userStorage.set(profile)
        })
        .catch(() => {
          // /me not yet implemented — fall back to cached user data
        })
    }

    setIsLoading(false)
  }, [])

  const handleToken = useCallback(async (accessToken: string) => {
    tokenStorage.set(accessToken)
    setToken(accessToken)

    try {
      const profile = await auth.me()
      setUser(profile)
      userStorage.set(profile)
    } catch {
      // Degrade gracefully; user object stays null until /me is available
    }
  }, [])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { access_token } = await auth.login(email, password)
      await handleToken(access_token)
      window.location.replace('/dashboard')
    },
    [handleToken],
  )

  const signUp = useCallback(
    async (data: UserRegisterRequest) => {
      const { access_token } = await auth.register(data)
      await handleToken(access_token)
      window.location.replace('/dashboard')
    },
    [handleToken],
  )

  const signInWithGoogle = useCallback(
    async (idToken: string) => {
      const { access_token } = await auth.google({ id_token: idToken })
      await handleToken(access_token)
      window.location.replace('/dashboard')
    },
    [handleToken],
  )

  const signOut = useCallback(() => {
    tokenStorage.clear()
    userStorage.clear()
    setToken(null)
    setUser(null)
    window.location.replace('/login')
  }, [])

  // Re-fetch the profile — used after edits made on the Settings page so the
  // sidebar (name, org name) reflects changes without a full page reload.
  const refreshUser = useCallback(async () => {
    const profile = await auth.me()
    setUser(profile)
    userStorage.set(profile)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
