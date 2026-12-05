'use client'

import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useClerk, useUser } from '@clerk/nextjs'
import { useSignIn, useSignUp } from '@clerk/nextjs/legacy'
import { extractClerkError, runWithFreshClerkSession } from './clerk-errors'

interface AuthSocialButtonProps {
  mode: 'signin' | 'signup'
  onError: (message: string) => void
}

export function AuthSocialButton({ mode, onError }: AuthSocialButtonProps) {
  const [loading, setLoading] = useState(false)
  const { isLoaded: signInLoaded, signIn } = useSignIn()
  const { isLoaded: signUpLoaded, signUp } = useSignUp()
  const { isSignedIn } = useUser()
  const { signOut } = useClerk()

  const handleGoogleAuth = async () => {
    onError('')
    setLoading(true)
    try {
      if (mode === 'signin') {
        if (!signInLoaded || !signIn) return
        await runWithFreshClerkSession({
          isSignedIn,
          signOut,
          task: () =>
            signIn.authenticateWithRedirect({
              strategy: 'oauth_google',
              redirectUrl: '/auth/sso-callback',
              redirectUrlComplete: '/auth/post-login',
            }),
        })
      } else {
        if (!signUpLoaded || !signUp) return
        await runWithFreshClerkSession({
          isSignedIn,
          signOut,
          task: () =>
            signUp.authenticateWithRedirect({
              strategy: 'oauth_google',
              redirectUrl: '/auth/sso-callback',
              redirectUrlComplete: '/auth/post-login',
            }),
        })
      }
    } catch (err) {
      onError(extractClerkError(err, 'Google sign-in could not be started.'))
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={loading}
        className="w-full h-11 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-sm font-semibold text-[#0B1220] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-slate-500" aria-hidden="true" />
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <div className="relative flex items-center">
        <div className="flex-1 border-t border-slate-200/80" />
        <span className="px-3 text-xs text-slate-400">Or continue with email</span>
        <div className="flex-1 border-t border-slate-200/80" />
      </div>
    </div>
  )
}
