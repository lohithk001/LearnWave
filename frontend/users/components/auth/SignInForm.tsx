'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Mail, Lock, Loader2, Check } from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { AuthInput } from './AuthInput'

const ROLES = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'MENTOR', label: 'Mentor' },
  { value: 'ADMIN', label: 'Admin' },
]

export function SignInForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { login } = useAuth()
  const shouldReduceMotion = useReducedMotion()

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

    setLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      })

      const data = await response.json()
      if (response.ok) {
        login(data.token, data.user)
        switch (data.user.role) {
          case 'ADMIN':
            router.push('/admin')
            break
          case 'MENTOR':
            router.push('/mentor')
            break
          case 'STUDENT':
          default:
            router.push('/student')
            break
        }
      } else {
        setError(data.error || 'Invalid email or password.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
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
      <div className="space-y-1.5">
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
          Welcome back
        </h1>
        <p className="text-sm text-slate-500">
          Continue your journey with LearnWave.
        </p>
      </div>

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

          <Link
            href="/auth/forgot-password"
            className="font-medium text-slate-500 hover:text-[#0052CC] transition-colors"
          >
            Forgot password?
          </Link>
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
          disabled={loading}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
          className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </motion.button>
      </form>
    </motion.div>
  )
}
