'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function OAuthSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const { setToken } = useAuth()

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    // use async IIFE so TS doesn't complain about .then()
    ;(async () => {
      await setToken(token) // This updates AuthContext state
      router.push('/')
    })()
  }, [token, router, setToken])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">Completing Login</h2>
          <p className="text-muted-foreground">Redirecting you to FlowPitch...</p>
        </div>
      </div>
    </div>
  )
}
