'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'

export default function PostLoginPage() {
  const { isLoaded, isSignedIn } = useUser()
  const { login } = useAuth()
  const router = useRouter()
  const [statusError, setStatusError] = useState('')

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.replace('/auth/login')
      return
    }

    async function syncAndRedirect(attempt = 1) {
      try {
        const res = await fetch('/api/auth/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        })

        if (res.status === 401 && attempt < 3) {
          setTimeout(() => syncAndRedirect(attempt + 1), 400)
          return
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}))
          setStatusError(errData.error || 'Could not sync your account. Please sign in again.')
          return
        }

        const data = await res.json()
        if (data.token && data.user) {
          login(data.token, data.user)
        }

        const role = data?.user?.role
        if (role === 'ADMIN' || role === 'COLLEGE_ADMIN' || role === 'SUPER_ADMIN') {
          router.replace('/admin')
          return
        }
        if (role === 'MENTOR') {
          router.replace('/mentor')
          return
        }
        if (data?.user?.mentorPending) {
          router.replace('/auth/mentor-success')
          return
        }
        if (data?.user?.needsOnboarding) {
          router.replace('/onboarding')
          return
        }

        router.replace('/student')
      } catch (err) {
        console.error('Post-login sync error:', err)
        setStatusError('Network error while setting up your session. Please refresh.')
      }
    }

    syncAndRedirect()
  }, [isLoaded, isSignedIn, router, login])

  return (
    <div className="min-h-screen bg-[#F4F3F0] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl px-8 py-6 shadow-sm border border-black/[0.04] flex items-center gap-3 text-sm font-medium text-[#0B1220]">
        {statusError ? (
          <div className="space-y-3 text-center">
            <p className="text-red-600">{statusError}</p>
            <button
              type="button"
              onClick={() => router.replace('/auth/login')}
              className="px-4 py-2 rounded-full bg-[#0052CC] text-white text-xs font-semibold"
            >
              Back to Sign in
            </button>
          </div>
        ) : (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#0052CC]" aria-hidden="true" />
            <span>Redirecting to your LearnWave portal...</span>
          </>
        )}
      </div>
    </div>
  )
}
