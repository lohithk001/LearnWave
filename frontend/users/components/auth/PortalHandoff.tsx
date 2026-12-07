'use client'

import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import logoImg from '@/frontend/assets/logo.png'

interface PortalHandoffProps {
  title: string
  subtitle: string
  stage?: string
  error?: string
  onRetry?: () => void
  onBackToLogin?: () => void
  children?: React.ReactNode
}

function WaveCalibrationMark({ active }: { active: boolean }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="inline-flex items-center gap-3" aria-hidden="true">
      <svg
        width="136"
        height="28"
        viewBox="0 0 136 28"
        fill="none"
        className="overflow-visible"
      >
        <path
          d="M2 14 C 18 4, 34 24, 50 14 C 66 4, 82 24, 98 14 C 110 7, 122 19, 134 14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-[#E4E4E7] dark:text-white/15"
        />
        {active && (
          <motion.path
            d="M2 14 C 18 4, 34 24, 50 14 C 66 4, 82 24, 98 14 C 110 7, 122 19, 134 14"
            stroke="#0052CC"
            strokeWidth="2.25"
            strokeLinecap="round"
            initial={shouldReduceMotion ? { pathLength: 1, opacity: 1 } : { pathLength: 0.28, pathOffset: 0 }}
            animate={
              shouldReduceMotion
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: [0.22, 0.42, 0.22], pathOffset: [0, 0.62, 0] }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.2 }
                : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        )}
      </svg>
    </div>
  )
}

export function PortalHandoff({
  title,
  subtitle,
  stage,
  error,
  onRetry,
  onBackToLogin,
  children,
}: PortalHandoffProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="min-h-screen bg-[#F1F2F4] dark:bg-[#0F1115] p-2 sm:p-4 text-[#151515] dark:text-white">
      {/* Desktop Dock Silhouette matching DashboardLayout */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed left-4 top-4 bottom-4 w-[58px] flex-col justify-between items-center pointer-events-none select-none"
      >
        <div className="w-full bg-white/80 dark:bg-[#16181D]/80 border border-white dark:border-white/10 rounded-[22px] p-2 flex flex-col items-center gap-2 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
          <div className="w-[42px] h-[42px] rounded-[13px] bg-[#0052CC]/10 border border-[#0052CC]/15" />
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="w-[42px] h-[42px] rounded-[13px] bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/5"
            />
          ))}
          <div className="w-6 h-px bg-[#ECEDEF] dark:bg-white/10 my-0.5" />
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="w-[42px] h-[42px] rounded-[13px] bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/5"
            />
          ))}
        </div>

        <div className="w-full bg-white/80 dark:bg-[#16181D]/80 border border-white dark:border-white/10 rounded-[22px] p-2 flex flex-col items-center gap-2 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
          <div className="w-[42px] h-[42px] rounded-[13px] bg-[#151515]/10 dark:bg-white/10" />
          <div className="w-6 h-px bg-[#ECEDEF] dark:bg-white/10 my-0.5" />
          <div className="w-[42px] h-[42px] rounded-[13px] bg-[#F5F5F6] dark:bg-[#1F2229]" />
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="md:pl-[76px]">
        <div className="min-h-[calc(100dvh-1rem)] sm:min-h-[calc(100vh-2rem)] bg-white dark:bg-[#16181D] rounded-[20px] sm:rounded-[24px] border border-[#ECEDEF] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden">
          {/* Quiet Header matching WorkspaceTopBar height */}
          <header className="px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between border-b border-[#ECEDEF]/80 dark:border-white/10">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src={logoImg.src}
                alt="LearnWave"
                className="w-7 h-7 object-cover rounded-lg"
              />
              <span className="text-sm font-bold tracking-tight text-[#151515] dark:text-white">
                LearnWave
              </span>
            </Link>
            <div className="h-7 w-24 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229]" aria-hidden="true" />
          </header>

          {/* Architectural Handoff Canvas */}
          <main className="flex-1 flex items-center justify-center px-5 py-10 sm:p-10">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[440px] space-y-6"
            >
              {!error && <WaveCalibrationMark active />}

              <div className="space-y-2">
                <h1 className="text-xl sm:text-[24px] font-bold tracking-[-0.025em] text-[#151515] dark:text-white leading-snug">
                  {error ? 'Unable to open your workspace' : title}
                </h1>
                <p className="text-sm text-[#71717A] leading-relaxed">
                  {error || subtitle}
                </p>
              </div>

              {error ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="h-10 px-4 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      <span>Try again</span>
                    </button>
                  )}
                  {onBackToLogin && (
                    <button
                      type="button"
                      onClick={onBackToLogin}
                      className="h-10 px-4 rounded-full border border-[#ECEDEF] dark:border-white/15 bg-white dark:bg-[#1F2229] hover:bg-[#F5F5F6] text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer"
                    >
                      Back to sign in
                    </button>
                  )}
                </div>
              ) : (
                <div className="pt-4 border-t border-[#ECEDEF] dark:border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <span>{stage || 'Checking account permissions'}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0052CC]" aria-hidden="true" />
                  </div>
                  <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                    <div className="h-11 rounded-xl bg-[#FAFAFB] dark:bg-[#1F2229]/60 border border-[#ECEDEF]/80 dark:border-white/5" />
                    <div className="h-11 rounded-xl bg-[#FAFAFB] dark:bg-[#1F2229]/60 border border-[#ECEDEF]/80 dark:border-white/5" />
                    <div className="h-11 rounded-xl bg-[#FAFAFB] dark:bg-[#1F2229]/60 border border-[#ECEDEF]/80 dark:border-white/5" />
                  </div>
                </div>
              )}

              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  )
}
