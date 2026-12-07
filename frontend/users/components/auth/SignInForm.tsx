'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Mail, Lock, Loader2, Check, KeyRound, ArrowLeft, ArrowRight } from 'lucide-react'
import { useClerk, useUser } from '@clerk/nextjs'
import { useSignIn } from '@clerk/nextjs/legacy'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { AuthInput } from './AuthInput'
import { AuthSocialButton } from './AuthSocialButton'
import { extractClerkError, runWithFreshClerkSession } from './clerk-errors'
import { resolvePostLoginDestination } from './post-login-handoff'

const ROLES = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'MENTOR', label: 'Mentor' },
  { value: 'ADMIN', label: 'Admin' },
]

type SignInView = 'credentials' | 'forgot-email' | 'forgot-reset' | 'second-factor'

export function SignInForm() {
  const [view, setView] = useState<SignInView>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [secondFactorStrategy, setSecondFactorStrategy] = useState<'email_code' | 'totp'>('totp')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingText, setLoadingText] = useState('Signing in...')
  const [continuingSession, setContinuingSession] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { isLoaded, signIn, setActive } = useSignIn()
  const { isSignedIn, user: clerkUser } = useUser()
  const { signOut } = useClerk()
  const { login: setLocalSession } = useAuth()
  const shouldReduceMotion = useReducedMotion()
  const signedInEmail = clerkUser?.primaryEmailAddress?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress

  const completeInlineSignIn = async (): Promise<boolean> => {
    setLoadingText('Opening workspace...')
    const syncRes = await resolvePostLoginDestination((token, user) => {
      setLocalSession(token, user as any)
    })
    if (!syncRes.ok) {
      setError(syncRes.error)
      return false
    }
    router.replace(syncRes.destination)
    return true
  }

  const handleContinueExisting = async () => {
    setError('')
    setContinuingSession(true)
    const syncRes = await resolvePostLoginDestination((token, user) => {
      setLocalSession(token, user as any)
    })
    if (!syncRes.ok) {
      setError(syncRes.error)
      setContinuingSession(false)
      return
    }
    router.replace(syncRes.destination)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setLoadingText('Signing in...')
    setLoading(true)
    let navigated = false
    try {
      if (role === 'ADMIN') {
        if (isSignedIn) {
          await signOut(() => {})
        }
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: email.trim(), password, role: 'ADMIN' }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data?.token || !data?.user) {
          setError(data?.error || 'Invalid admin email or password.')
          return
        }
        setLocalSession(data.token, data.user)
        navigated = true
        window.location.assign('/admin')
        return
      }

      if (!isLoaded || !signIn) {
        setError('Authentication service is initializing. Please try again.')
        return
      }

      const result = await runWithFreshClerkSession({
        isSignedIn,
        signOut,
        task: () =>
          signIn.create({
            identifier: email,
            password,
          }),
      })

      const status = result.status as string | null
      if (status === 'complete') {
        await setActive({ session: result.createdSessionId })
        navigated = await completeInlineSignIn()
      } else if (status === 'needs_second_factor' || status === 'needs_client_trust') {
        const factors = (result.supportedSecondFactors || []) as Array<{
          strategy?: string
          emailAddressId?: string
        }>
        const emailFactor = factors.find((f) => f.strategy === 'email_code')
        if (emailFactor) {
          await result.prepareSecondFactor({
            strategy: 'email_code',
            ...(emailFactor.emailAddressId ? { emailAddressId: emailFactor.emailAddressId } : {}),
          } as any)
          setSecondFactorStrategy('email_code')
        } else {
          setSecondFactorStrategy('totp')
        }
        setCode('')
        setView('second-factor')
      } else if (status === 'needs_first_factor') {
        setError('Additional verification is required to complete sign in.')
      } else {
        setError('Unable to complete sign in. Please try again.')
      }
    } catch (err) {
      const clerkMsg = extractClerkError(err, '')
      setError(
        clerkMsg || (err instanceof Error ? err.message : 'Invalid email or password.')
      )
    } finally {
      if (!navigated) setLoading(false)
    }
  }

  const handleSecondFactor = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!code.trim()) {
      setError('Please enter the verification code.')
      return
    }
    if (!isLoaded || !signIn) return

    setLoadingText('Verifying...')
    setLoading(true)
    let navigated = false
    try {
      const result = await signIn.attemptSecondFactor({
        strategy: secondFactorStrategy,
        code: code.trim(),
      })
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        navigated = await completeInlineSignIn()
      } else {
        setError('Verification could not be completed.')
      }
    } catch (err) {
      setError(extractClerkError(err, 'Invalid verification code.'))
    } finally {
      if (!navigated) setLoading(false)
    }
  }

  const handleForgotEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.includes('@')) {
      setError('Please enter your account email address.')
      return
    }
    if (!isLoaded || !signIn) return

    setLoading(true)
    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      })
      setView('forgot-reset')
    } catch (err) {
      setError(extractClerkError(err, 'Could not send password reset code.'))
    } finally {
      setLoading(false)
    }
  }

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!code.trim()) {
      setError('Please enter the 6-digit reset code sent to your email.')
      return
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (!isLoaded || !signIn) return

    setLoadingText('Updating password...')
    setLoading(true)
    let navigated = false
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: code.trim(),
        password: newPassword,
      })
      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        navigated = await completeInlineSignIn()
      } else {
        setError('Could not complete password reset.')
      }
    } catch (err) {
      setError(extractClerkError(err, 'Invalid code or password.'))
    } finally {
      if (!navigated) setLoading(false)
    }
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <AnimatePresence mode="wait">
        {view === 'credentials' && (
          <motion.div
            key="credentials"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                Welcome back
              </h1>
              <p className="text-sm text-slate-500">
                Continue your journey with LearnWave.
              </p>
            </div>

            {isSignedIn && signedInEmail && (
              <div className="rounded-xl bg-[#F8F8F6] border border-black/[0.06] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 truncate">
                  Active: <strong className="text-[#0B1220]">{signedInEmail}</strong>
                </span>
                <button
                  type="button"
                  disabled={continuingSession}
                  onClick={handleContinueExisting}
                  className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#0052CC] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  <span>{continuingSession ? 'Opening...' : 'Continue'}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Google OAuth & Divider */}
            <AuthSocialButton mode="signin" onError={setError} />

            {/* Clean Segmented Role Selector */}
            <div
              role="radiogroup"
              aria-label="Account role"
              className="grid grid-cols-3 gap-1.5 bg-[#F4F4F5] p-1 rounded-xl"
            >
              {ROLES.map((r) => {
                const active = role === r.value
                return (
                  <button
                    key={r.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRole(r.value)}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] ${
                      active
                        ? 'bg-white text-[#0B1220] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1220]'
                    }`}
                  >
                    {r.label}
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <AuthInput
                id="signin-email"
                label="Email address"
                type="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                autoComplete="email"
                required
              />

              <AuthInput
                id="signin-password"
                label="Password"
                isPassword
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
                autoComplete="current-password"
                required
              />

              <div className="flex items-center justify-between pt-0.5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe(!rememberMe)}
                    className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                      rememberMe
                        ? 'bg-[#0052CC] border-[#0052CC] text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {rememberMe && <Check className="w-3 h-3" aria-hidden="true" />}
                  </button>
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setView('forgot-email')
                  }}
                  className="font-medium text-slate-500 hover:text-[#0052CC] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs font-medium text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                disabled={loading || !isLoaded}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{loadingText}</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </motion.button>
            </form>
          </motion.div>
        )}

        {view === 'forgot-email' && (
          <motion.div
            key="forgot-email"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                Reset password
              </h1>
              <p className="text-sm text-slate-500">
                Enter your email to receive a reset code.
              </p>
            </div>

            <form onSubmit={handleForgotEmail} className="space-y-4" noValidate>
              <AuthInput
                id="forgot-email-input"
                label="Email address"
                type="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                autoComplete="email"
                required
              />

              {error && (
                <div
                  role="alert"
                  className="text-xs font-medium text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <span>Send reset code</span>
                )}
              </motion.button>

              <button
                type="button"
                onClick={() => {
                  setError('')
                  setView('credentials')
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1220] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Back to sign in
              </button>
            </form>
          </motion.div>
        )}

        {view === 'forgot-reset' && (
          <motion.div
            key="forgot-reset"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                Check your email
              </h1>
              <p className="text-sm text-slate-500">
                Enter the code sent to {email} and choose a new password.
              </p>
            </div>

            <form onSubmit={handleForgotReset} className="space-y-4" noValidate>
              <AuthInput
                id="reset-code"
                label="Verification code"
                type="text"
                placeholder="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                icon={<KeyRound className="w-4 h-4" />}
                required
              />

              <AuthInput
                id="reset-new-password"
                label="New password"
                isPassword
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                icon={<Lock className="w-4 h-4" />}
                autoComplete="new-password"
                required
              />

              {error && (
                <div
                  role="alert"
                  className="text-xs font-medium text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <span>Update password &amp; sign in</span>
                )}
              </motion.button>
            </form>
          </motion.div>
        )}

        {view === 'second-factor' && (
          <motion.div
            key="second-factor"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                {secondFactorStrategy === 'email_code'
                  ? 'Verify your email'
                  : 'Two-step verification'}
              </h1>
              <p className="text-sm text-slate-500">
                {secondFactorStrategy === 'email_code'
                  ? `Enter the 6-digit verification code sent to ${email}.`
                  : 'Enter the verification code from your authenticator.'}
              </p>
            </div>

            <form onSubmit={handleSecondFactor} className="space-y-4" noValidate>
              <AuthInput
                id="two-factor-code"
                label="Verification code"
                type="text"
                placeholder="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                icon={<KeyRound className="w-4 h-4" />}
                required
              />

              {error && (
                <div
                  role="alert"
                  className="text-xs font-medium text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3.5 py-2.5"
                >
                  {error}
                </div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{loadingText}</span>
                  </>
                ) : (
                  <span>Verify &amp; sign in</span>
                )}
              </motion.button>
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setView('credentials')
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1220] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Back to sign in
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
