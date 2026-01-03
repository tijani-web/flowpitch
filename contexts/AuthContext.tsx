'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, ApiError } from '@/lib/api'

// ===== AUTH TYPES =====
interface User {
  id: string
  email: string
  name: string
  username?: string
  avatar_url?: string
  bio?: string
  role: string
  createdAt: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, username?: string) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  oauthLogin: (provider: 'google' | 'github') => void
  setToken: (token: string) => Promise<void> 
}

// ===== AUTH CONTEXT =====
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ===== AUTH PROVIDER =====
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  })
  const router = useRouter()

  // ===== INITIALIZE AUTH =====
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      const token = localStorage.getItem('flowpitch-token')
      const userData = localStorage.getItem('flowpitch-user')

      if (token && userData) {
        const user = JSON.parse(userData)
        setAuthState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }))
      }
    } catch (error) {
      console.error('Auth initialization error:', error)
      clearAuth()
      setAuthState(prev => ({ ...prev, isLoading: false }))
    }
  }

  // ===== CLEAR AUTH =====
  const clearAuth = () => {
    localStorage.removeItem('flowpitch-token')
    localStorage.removeItem('flowpitch-user')
    setAuthState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }

  // ===== SET TOKEN =====

const setToken = async (token: string): Promise<void> => {
  if (authState.token === token && authState.isAuthenticated) {
    console.log('🔄 Token already set, skipping...')
    return Promise.resolve()
  }

  try {
    setAuthState(prev => ({ 
      ...prev, 
      isLoading: true 
    }))
    
    localStorage.setItem('flowpitch-token', token)

    // Wait for the profile fetch to complete
    const response = await api.users.getProfile(token)
    const user = response.data

    localStorage.setItem('flowpitch-user', JSON.stringify(user))
    setAuthState({
      user,
      token,
      isLoading: false,
      isAuthenticated: true,
    })
    
    // console.log('✅ Token set successfully for user:', user.name)
  } catch (error) {
    console.error('❌ Failed to set token:', error)
    
    // If profile fetch fails, clear the invalid token
    localStorage.removeItem('flowpitch-token')
    setAuthState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    })
    
    throw error 
  }
}

  // ===== LOGIN FUNCTION =====
  const login = async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }))
      const response = await api.auth.login({ email, password })

      if (response.success) {
        const { user, token } = response.data
        localStorage.setItem('flowpitch-token', token)
        localStorage.setItem('flowpitch-user', JSON.stringify(user))

        setAuthState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        })

        router.push('/')
      }
    } catch (error: any) {
      setAuthState(prev => ({ ...prev, isLoading: false }))
      if (error instanceof ApiError) {
        throw new Error(error.message || 'Login failed. Please check your credentials.')
      } else {
        throw new Error('Network error. Please try again.')
      }
    }
  }

  // ===== REGISTER FUNCTION =====
  const register = async (name: string, email: string, password: string, username?: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }))
      const response = await api.auth.register({ name, email, password, username })

      if (response.success) {
        const { user, token } = response.data
        localStorage.setItem('flowpitch-token', token)
        localStorage.setItem('flowpitch-user', JSON.stringify(user))

        setAuthState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        })

        router.push('/')
      }
    } catch (error: any) {
      setAuthState(prev => ({ ...prev, isLoading: false }))
      if (error instanceof ApiError) {
        if (error.status === 409) {
          throw new Error('Email or username already exists. Please use different credentials.')
        }
        throw new Error(error.message || 'Registration failed. Please try again.')
      } else {
        throw new Error('Network error. Please try again.')
      }
    }
  }

  // ===== OAUTH LOGIN =====
  const oauthLogin = (provider: 'google' | 'github') => {
    const oauthUrl = api.oauth[provider]
    window.location.href = oauthUrl
  }

  // ===== LOGOUT FUNCTION =====
  const logout = async () => {
    try {
      if (authState.token) {
        await api.auth.logout(authState.token)
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      clearAuth()
      router.push('/')
    }
  }

  // ===== UPDATE USER FUNCTION =====
  const updateUser = (userData: Partial<User>) => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...userData }
      setAuthState(prev => ({ ...prev, user: updatedUser }))
      localStorage.setItem('flowpitch-user', JSON.stringify(updatedUser))
    }
  }

  // ===== CONTEXT VALUE =====
  const contextValue: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    updateUser,
    oauthLogin,
    setToken,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// ===== USE AUTH HOOK =====
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
