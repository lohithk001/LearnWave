'use client'

import React, { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Mail, Lock, User, Loader2, Check, KeyRound, ArrowLeft } from 'lucide-react'
import { useClerk, useUser } from '@clerk/nextjs'
import { useSignUp } from '@clerk/nextjs/legacy'
import { AuthInput } from './AuthInput'
import { AuthSocialButton } from './AuthSocialButton'
import { extractClerkError, runWithFreshClerkSession } from './clerk-errors'

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
]

export function SignUpForm() {
  const [step, setStep] = useState<'form' | 'verify'>('form')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'STUDENT' | 'MENTOR'>('STUDENT')
  const [branch, setBranch] = useState(BRANCHES[0])
  const [semester, setSemester] = useState('5')
  const [expertise, setExpertise] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [code, setCode] = useState('')
  const [agreed, setAgreed] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { isLoaded, signUp, setActive } = useSignUp()
  const { isSignedIn } = useUser()
  const { signOut } = useClerk()
  const shouldReduceMotion = useReducedMotion()

  const strength = useMemo(() => {
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 10) score++
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++
    return score
  }, [password])

  const completeOnboarding = async (sessionId: string | null) => {
    if (sessionId && setActive) {
      await setActive({ session: sessionId })
    }
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(
        'learnwave_onboarding',
        JSON.stringify({
          name,
          requestedRole: role,
          branch,
          semester: parseInt(semester, 10),
          expertise: expertise
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        })
      )
    }
    router.push('/onboarding')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!agreed) {
      setError('Please accept the Terms of Service and Privacy Policy.')
      return
    }
    if (!isLoaded || !signUp) {
      setError('Authentication service is initializing. Please try again.')
      return
    }

    const [firstName = '', ...rest] = name.trim().split(/\s+/)
    const lastName = rest.join(' ')

    setLoading(true)
    try {
      const result = await runWithFreshClerkSession({
        isSignedIn,
        signOut,
        task: () =>
          signUp.create({
            emailAddress: email,
            password,
            firstName,
            lastName: lastName || undefined,
          }),
      })

      if (result.status === 'complete') {
        await completeOnboarding(result.createdSessionId)
      } else {
        await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
        setStep('verify')
      }
    } catch (err) {
      setError(extractClerkError(err, 'Unable to create account. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!code.trim()) {
      setError('Please enter the verification code sent to your email.')
      return
    }
    if (!isLoaded || !signUp) return

    setLoading(true)
    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      })

      if (result.status === 'complete') {
        await completeOnboarding(result.createdSessionId)
      } else {
        setError('Verification could not be completed. Please try again.')
      }
    } catch (err) {
      setError(extractClerkError(err, 'Invalid or expired verification code.'))
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!isLoaded || !signUp) return
    setError('')
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
    } catch (err) {
      setError(extractClerkError(err, 'Could not resend code. Please wait a moment.'))
    }
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <AnimatePresence mode="wait">
        {step === 'form' ? (
          <motion.div
            key="signup-form"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                Create your account
              </h1>
              <p className="text-sm text-slate-500">
                Your next learning journey starts here.
              </p>
            </div>

            {/* Google OAuth & Divider */}
            <AuthSocialButton mode="signup" onError={setError} />

            {/* Role Toggle */}
            <div
              role="radiogroup"
              aria-label="Account role"
              className="grid grid-cols-2 gap-1.5 bg-[#F4F4F5] p-1 rounded-xl"
            >
              {(['STUDENT', 'MENTOR'] as const).map((r) => {
                const active = role === r
                return (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRole(r)}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] ${
                      active
                        ? 'bg-white text-[#0B1220] shadow-xs'
                        : 'text-slate-500 hover:text-[#0B1220]'
                    }`}
                  >
                    {r === 'STUDENT' ? 'Student' : 'Mentor'}
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              <AuthInput
                id="signup-name"
                label="Full name"
                type="text"
                placeholder="Aarav Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                icon={<User className="w-4 h-4" />}
                autoComplete="name"
                required
              />

              <AuthInput
                id="signup-email"
                label="College email"
                type="email"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                autoComplete="email"
                required
              />

              {role === 'STUDENT' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="signup-branch" className="block text-xs font-semibold text-[#0B1220]">
                      Branch
                    </label>
                    <select
                      id="signup-branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full h-11 rounded-xl bg-[#F4F4F5] px-3 text-xs font-medium text-[#0B1220] border border-transparent focus:bg-white focus:border-[#0052CC] focus:outline-none truncate"
                    >
                      {BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="signup-sem" className="block text-xs font-semibold text-[#0B1220]">
                      Semester
                    </label>
                    <select
                      id="signup-sem"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full h-11 rounded-xl bg-[#F4F4F5] px-3 text-xs font-medium text-[#0B1220] border border-transparent focus:bg-white focus:border-[#0052CC] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <AuthInput
                  id="signup-expertise"
                  label="Areas of expertise"
                  type="text"
                  placeholder="e.g., Systems, DSA, Placements"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AuthInput
                  id="signup-password"
                  label="Password"
                  isPassword
                  placeholder="Create password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  autoComplete="new-password"
                  required
                />

                <AuthInput
                  id="signup-confirm"
                  label="Confirm password"
                  isPassword
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  error={
                    confirmPassword && confirmPassword !== password
                      ? 'Passwords do not match'
                      : undefined
                  }
                  autoComplete="new-password"
                  required
                />
              </div>

              {/* Password Strength Bar */}
              {password.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        strength >= level
                          ? strength === 1
                            ? 'bg-amber-400'
                            : strength === 2
                            ? 'bg-sky-500'
                            : 'bg-emerald-500'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              )}

              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600 pt-0.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agreed}
                  onClick={() => setAgreed(!agreed)}
                  className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                    agreed
                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  {agreed && <Check className="w-3 h-3" aria-hidden="true" />}
                </button>
                <span>I agree to the Terms of Service &amp; Privacy Policy</span>
              </label>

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
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>Create account</span>
                )}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="signup-verify"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                Verify your email
              </h1>
              <p className="text-sm text-slate-500">
                Enter the verification code sent to {email}.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4" noValidate>
              <AuthInput
                id="signup-verify-code"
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
                className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify &amp; continue</span>
                )}
              </motion.button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep('form')
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-500 hover:text-[#0B1220] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit details
                </button>

                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-[#0052CC] hover:underline cursor-pointer"
                >
                  Resend code
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
