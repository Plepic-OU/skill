import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { resetState } from '../data/state'

// Set while a user is signed in. Firebase keeps its session in IndexedDB, which
// cannot be read before the first render, and on mobile and Safari it loads
// Google's sign-in iframe before it reports at all.
const SIGNED_IN_KEY = 'plepic-skill-signed-in'

interface AuthContextValue {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true })

function wasSignedInLastVisit() {
  return localStorage.getItem(SIGNED_IN_KEY) !== null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // A visitor who was signed out sees the page at once; Firebase loads after it.
  const [loading, setLoading] = useState(wasSignedInLastVisit)

  const wasSignedIn = useRef(false)

  useEffect(() => {
    let active = true
    let unsubscribe = () => {}
    const onChange = (firebaseUser: User | null) => {
      // Only a sign-out clears levels; progress made without an account stays.
      if (!firebaseUser && wasSignedIn.current) resetState()
      wasSignedIn.current = firebaseUser !== null
      if (firebaseUser) localStorage.setItem(SIGNED_IN_KEY, '1')
      else localStorage.removeItem(SIGNED_IN_KEY)
      setUser(firebaseUser)
      setLoading(false)
    }
    const subscribe = async () => {
      const { onAuthChange } = await import('../data/auth')
      if (active) unsubscribe = onAuthChange(onChange)
    }
    if (wasSignedInLastVisit() || document.readyState === 'complete') subscribe()
    else window.addEventListener('load', subscribe, { once: true })
    return () => {
      active = false
      window.removeEventListener('load', subscribe)
      unsubscribe()
    }
  }, [])

  return <AuthContext value={{ user, loading }}>{children}</AuthContext>
}

export function useAuth() {
  return useContext(AuthContext)
}
