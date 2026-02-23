import { createContext, useContext, useEffect, useState } from 'react'

interface AuthUser { id: string; email: string }
interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  signInWithGoogle?: () => Promise<void>
  signInWithFacebook?: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEMO_MODE = (import.meta.env.VITE_DEMO_MODE === 'true')
const USE_HOSTINGER_SQL = (import.meta.env.VITE_USE_HOSTINGER_SQL === 'true')
const ENABLE_OAUTH = (import.meta.env.VITE_ENABLE_OAUTH === 'true')

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (DEMO_MODE) {
      setTimeout(() => { setUser({ id: 'demo-user-id', email: 'demo@example.com' }); setLoading(false) }, 300)
      return
    }
    if (USE_HOSTINGER_SQL) {
      const fetchMe = async () => {
        try {
          const res = await fetch('/api/auth/me.php')
          const data = await res.json()
          setUser(data)
        } catch {
          setUser(null)
        } finally {
          setLoading(false)
        }
      }
      fetchMe()
    } else {
      setLoading(false)
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    if (DEMO_MODE) {
      setUser({ id: 'demo-user-id', email })
      return
    }
    if (USE_HOSTINGER_SQL) {
      try {
        const res = await fetch('/api/auth/login.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
           throw new Error("O servidor não retornou JSON. Se você está testando localmente sem PHP, isso é esperado. Na Hostinger funcionará.");
        }
        if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || 'login_failed') }
        const data = await res.json()
        setUser(data)
        return
      } catch (e: any) {
        console.error("Login Error:", e);
        throw e;
      }
    }
  }

  const signUp = async (email: string, password: string) => {
    if (DEMO_MODE) {
      setUser({ id: 'demo-user-id', email })
      return
    }
    if (USE_HOSTINGER_SQL) {
      const res = await fetch('/api/auth/register.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || 'register_failed') }
      const data = await res.json()
      setUser(data)
      return
    }
  }

  const signOut = async () => {
    if (DEMO_MODE) {
      setUser(null)
      return
    }
    if (USE_HOSTINGER_SQL) {
      const res = await fetch('/api/auth/logout.php', { method: 'POST' })
      if (!res.ok) throw new Error('logout_failed')
      setUser(null)
      return
    }
  }

  const signInWithGoogle = ENABLE_OAUTH ? async () => { window.location.href = '/api/auth/google.php' } : undefined
  const signInWithFacebook = ENABLE_OAUTH ? async () => { window.location.href = '/api/auth/facebook.php' } : undefined

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, signInWithGoogle, signInWithFacebook }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}