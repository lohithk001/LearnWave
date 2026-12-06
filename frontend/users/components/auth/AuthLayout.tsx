'use client'

import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import logoImg from '@/frontend/assets/logo.png'
import { AuthIllustration } from './AuthIllustration'

interface AuthLayoutProps {
  mode: 'signin' | 'signup' | 'status'
  onSwitchMode?: (mode: 'signin' | 'signup') => void
  children: React.ReactNode
}

export function AuthLayout({ mode, onSwitchMode, children }: AuthLayoutProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="min-h-screen bg-[#F4F3F0] flex items-center justify-center p-3 sm:p-6 md:p-8 text-[#0B1220]">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[1140px] lg:min-h-[660px] bg-white rounded-2xl sm:rounded-[28px] p-2.5 sm:p-4 shadow-[0_24px_64px_rgba(11,18,32,0.06)] border border-black/[0.04] grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Left Warm-Grey Illustration Panel (~43%) */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-5 bg-[#F0EFEA] rounded-[20px] p-6 flex-col justify-between"
        >
          {/* Original LearnWave Logo in Top-Left */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 w-fit rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            <img
              src={logoImg.src}
              alt="LearnWave"
              className="w-9 h-9 object-cover rounded-lg mix-blend-multiply"
            />
            <span className="text-base font-bold tracking-tight text-[#0B162C]">
              LearnWave
            </span>
          </Link>

          <AuthIllustration />

          <div className="text-xs text-slate-500 font-medium">
            VTU Academic &amp; Campus Ecosystem
          </div>
        </motion.div>

        {/* Right Authentication Form Panel (~57%) */}
        <div className="lg:col-span-7 flex flex-col justify-between px-4 sm:px-10 md:px-14 py-5 sm:py-7">
          {/* Top Bar: Mobile Logo + Switch Link */}
          <div className="flex items-center justify-between lg:justify-end gap-4">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-2"
            >
              <img
                src={logoImg.src}
                alt="LearnWave"
                className="w-8 h-8 object-cover rounded-lg"
              />
              <span className="text-sm font-bold text-[#0B162C]">LearnWave</span>
            </Link>

            <div className="text-xs sm:text-[13px] text-slate-500">
              {mode === 'signin' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode?.('signup')}
                    className="font-semibold text-[#0B1220] hover:text-[#0052CC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-sm"
                  >
                    Sign up
                  </button>
                </>
              ) : mode === 'signup' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchMode?.('signin')}
                    className="font-semibold text-[#0B1220] hover:text-[#0052CC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-sm"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Already approved?{' '}
                  <Link
                    href="/auth/login"
                    className="font-semibold text-[#0B1220] hover:text-[#0052CC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-sm"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Centered Form Area */}
          <div className="w-full max-w-[400px] mx-auto my-auto py-5 sm:py-8">
            {children}
          </div>

          {/* Footer Legal Note */}
          <div className="text-center text-[11px] text-slate-400">
            By continuing, you agree to LearnWave&apos;s Terms of Service and Privacy Policy.
          </div>
        </div>
      </motion.div>
    </div>
  )
}
