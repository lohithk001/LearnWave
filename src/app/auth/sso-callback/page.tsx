'use client'

import React from 'react'
import { AuthenticateWithRedirectCallback } from '@clerk/nextjs'
import { Loader2 } from 'lucide-react'

export default function SSOCallbackPage() {
  return (
    <div className="min-h-screen bg-[#F4F3F0] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl px-8 py-6 shadow-sm border border-black/[0.04] flex items-center gap-3 text-sm font-medium text-[#0B1220]">
        <Loader2 className="w-4 h-4 animate-spin text-[#0052CC]" aria-hidden="true" />
        <span>Completing sign in...</span>
        <AuthenticateWithRedirectCallback
          signInUrl="/auth/login"
          signUpUrl="/auth/register"
          signInFallbackRedirectUrl="/auth/post-login"
          signUpFallbackRedirectUrl="/auth/post-login"
          signInForceRedirectUrl="/auth/post-login"
          signUpForceRedirectUrl="/auth/post-login"
          continueSignUpUrl="/auth/register"
        />
      </div>
    </div>
  )
}
