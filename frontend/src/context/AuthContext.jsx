import { useEffect, useState } from 'react'
import { supabase } from '../api/supabase'
import { Session } from './session'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(supabase ? undefined : null)
  useEffect(() => {
    localStorage.removeItem('user')
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (user === undefined) return <div className="center" role="status">Loading workspace…</div>
  return <Session.Provider value={{ user }}>{children}</Session.Provider>
}
