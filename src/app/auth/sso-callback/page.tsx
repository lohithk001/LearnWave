'use client'

import React from 'react'
import { AuthenticateWithRedirectCallback } from '@clerk/nextjs'
import { PortalHandoff } from '@/frontend/users/components/auth/PortalHandoff'

export default function SSOCallbackPage() {
  return (
    <PortalHandoff
      title="Completing Google sign-in"
      subtitle="Confirming your identity and connecting straight into your LearnWave workspace."
      stage="Finalizing OAuth session"
    >
      <AuthenticateWithRedirectCallback
        signInUrl="/auth/login"
        signUpUrl="/auth/register"
        signInFallbackRedirectUrl="/auth/post-login"
        signUpFallbackRedirectUrl="/auth/post-login"
        signInForceRedirectUrl="/auth/post-login"
        signUpForceRedirectUrl="/auth/post-login"
        continueSignUpUrl="/auth/register"
      />
    </PortalHandoff>
  )
}
