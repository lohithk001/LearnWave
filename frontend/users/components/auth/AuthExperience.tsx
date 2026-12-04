'use client'

import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AuthLayout } from './AuthLayout'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'

interface AuthExperienceProps {
  initialMode: 'signin' | 'signup'
}

export function AuthExperience({ initialMode }: AuthExperienceProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode)

  const handleSwitchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode)
    const targetPath = nextMode === 'signin' ? '/auth/login' : '/auth/register'
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath)
    }
  }

  return (
    <AuthLayout mode={mode} onSwitchMode={handleSwitchMode}>
      <AnimatePresence mode="wait">
        {mode === 'signin' ? (
          <SignInForm key="signin" />
        ) : (
          <SignUpForm key="signup" />
        )}
      </AnimatePresence>
    </AuthLayout>
  )
}
