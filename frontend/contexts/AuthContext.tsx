'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useUser, useClerk } from '@clerk/nextjs'

interface User {
  id: string
  email: string
  name: string
  role: string
  phone?: string
  usn?: string
  branch?: string
  semester?: number
  avatarUrl?: string
  university?: string
  college?: string
  xp?: number
  level?: number
  equippedTitle?: string
  equippedFrame?: string | null
  mentorProfile?: {
    approved: boolean
    rating?: number
  }
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  login: (token: string, user: User) => void
  updateUser: (updatedFields: Partial<User>) => void
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { isLoaded: clerkLoaded, isSignedIn } = useUser()
  const { signOut } = useClerk()

  if (typeof window !== 'undefined' && localStorage.getItem('token')) {
    localStorage.removeItem('token')
  }

  useEffect(() => {
    async function syncAndLoadUser() {
      setLoading(true)
      try {
        if (clerkLoaded && isSignedIn) {
          const syncRes = await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          })
          if (syncRes.ok) {
            const syncData = await syncRes.json()
            if (syncData.token && syncData.user) {
              setToken(syncData.token)
              setUser(syncData.user)
            }
          }
        }

        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          setToken(data.token)
          setUser(data.user)
        } else if (clerkLoaded && !isSignedIn) {
          setToken(null)
          setUser(null)
        }
      } catch (error) {
        console.error('Error syncing/fetching user:', error)
      } finally {
        setLoading(false)
      }
    }

    if (clerkLoaded) {
      syncAndLoadUser()
    }
  }, [clerkLoaded, isSignedIn])

  const login = (newToken: string, newUser: User) => {
    setToken(newToken)
    setUser(newUser)
    setLoading(false)
  }

  const updateUser = (updatedFields: Partial<User>) => {
    setUser((prevUser) => {
      if (!prevUser) return null
      return { ...prevUser, ...updatedFields }
    })
  }

  const logout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Clerk signOut error:', error)
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    }
    setToken(null)
    setUser(null)
    window.location.href = '/'
  }

  const isAuthenticated = !!user && !!token

  return (
    <AuthContext.Provider value={{ user, token, loading, login, updateUser, logout, isAuthenticated }}>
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
