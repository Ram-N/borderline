import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'

// games-api deliberately returns only an id and first name (players are mostly minors).
export interface User {
  id: string
  name: string
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api<User | null>('/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // Google returns the player to games-api, which sets the cookie and sends them back here.
  async function signInWithGoogle() {
    const { url } = await api<{ url: string }>('/api/auth/sign-in/social', {
      method: 'POST',
      body: JSON.stringify({ provider: 'google', callbackURL: window.location.href }),
    })
    window.location.href = url
  }

  async function signOut() {
    await api('/api/auth/sign-out', { method: 'POST', body: '{}' })
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
