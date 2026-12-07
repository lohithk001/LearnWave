'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { PortalHandoff } from '@/frontend/users/components/auth/PortalHandoff'
import { resolvePostLoginDestination } from '@/frontend/users/components/auth/post-login-handoff'

export default function PostLoginPage() {
  const { isLoaded, isSignedIn } = useUser()
  const { login } = useAuth()
  const router = useRouter()
  const [statusError, setStatusError] = useState('')
  const [stage, setStage] = useState('Verifying active session')

  const syncAccount = useCallback(async () => {
    setStatusError('')
    setStage('Syncing cohort permissions')

    const result = await resolvePostLoginDestination((token, user) => {
      login(token, user as any)
    })

    if (!result.ok) {
      setStatusError(result.error)
      return
    }

    setStage('Entering workspace')
    router.replace(result.destination)
  }, [login, router])

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.replace('/auth/login')
      return
    }
    syncAccount()
  }, [isLoaded, isSignedIn, router, syncAccount])

  return (
    <PortalHandoff
      title="Opening your workspace"
      subtitle="Matching your verified account with your LearnWave role and academic cohort."
      stage={stage}
      error={statusError}
      onRetry={syncAccount}
      onBackToLogin={() => router.replace('/auth/login')}
    />
  )
}
