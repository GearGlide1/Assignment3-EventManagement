import { createContext, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('campusmeet'))?.user)

  function signIn(session) {
    sessionStorage.setItem('campusmeet', JSON.stringify(session))
    setUser(session.user)
  }

  function signOut() {
    sessionStorage.removeItem('campusmeet')
    setUser(null)
  }

  useEffect(() => {
    function expired() {
      signOut()
      toast.error('Session expired. Please sign in again.')
    }
    window.addEventListener('session-expired', expired)
    return () => window.removeEventListener('session-expired', expired)
  }, [])

  const manager = ['organizer', 'admin'].includes(user?.role)
  return (
    <AuthContext.Provider value={{ user, manager, signIn, signOut }}>{children}</AuthContext.Provider>
  )
}
