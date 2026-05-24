import { useState, useCallback, useEffect } from 'react'
import type { User } from '../lib/auth'

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('dash_user')
    return stored ? JSON.parse(stored) : null
  })

  useEffect(() => {
    const token = localStorage.getItem('dash_token')
    if (!token) setUser(null)
  }, [])

  const setSession = useCallback((token: string, userData: User) => {
    localStorage.setItem('dash_token', token)
    localStorage.setItem('dash_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('dash_token')
    localStorage.removeItem('dash_user')
    setUser(null)
  }, [])

  return { user, setSession, logout }
}
