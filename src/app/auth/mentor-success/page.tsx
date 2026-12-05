'use client'

import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Check, Clock, Mail, Sparkles } from 'lucide-react'
import { AuthLayout } from '@/frontend/users/components/auth/AuthLayout'

const REVIEW_STEPS = [
  {
    title: 'Application & resume received',
    detail: 'Your mentor credentials have been queued safely.',
    status: 'done' as const,
    badge: 'Completed',
  },
  {
    title: 'Academic team verification',
    detail: 'Manual profile review typically finishes within 24–48 hours.',
    status: 'active' as const,
    badge: '24–48 hrs',
  },
  {
    title: 'Dashboard activation email',
    detail: "We'll send your confirmation email as soon as you're approved.",
    status: 'pending' as const,
    badge: 'By email',
  },
]

export default function MentorSuccessPage() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <AuthLayout mode="status">
      <div className="space-y-6">
        {/* Animated Approval Checkmark + Status Pill */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3.5"
        >
          <div className="relative flex items-center justify-center w-12 h-12 shrink-0">
            {!shouldReduceMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.85, opacity: 0.5 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="absolute inset-0 rounded-2xl bg-emerald-500/25"
              />
            )}
            <div className="relative w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shadow-[0_6px_16px_rgba(16,185,129,0.12)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-emerald-600"
                aria-hidden="true"
              >
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-[11px] font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Application submitted
          </span>
        </motion.div>

        {/* Heading & Lead */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-1.5"
        >
          <h1 className="text-[28px] sm:text-[30px] font-bold tracking-[-0.03em] text-[#0B1220] leading-tight">
            You&apos;re in the review queue
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Thanks for applying to mentor on LearnWave. We&apos;ll notify you by email the moment your profile goes live.
          </p>
        </motion.div>

        {/* Staggered Verification Timeline */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl bg-[#F8F8F6] border border-black/[0.06] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0B1220]">Verification progress</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0052CC]">
              <Clock className="w-3 h-3" aria-hidden="true" />
              24–48 hour turnaround
            </span>
          </div>

          <div className="relative space-y-3.5 pl-7">
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-2.5 bottom-2.5 w-px bg-slate-200"
            />

            {REVIEW_STEPS.map((step, idx) => (
              <motion.div
                key={step.title}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.3,
                  delay: 0.26 + idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative flex items-start justify-between gap-3"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-7 top-0.5 w-[22px] h-[22px] rounded-full flex items-center justify-center border ${
                    step.status === 'done'
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : step.status === 'active'
                      ? 'bg-white border-[#0052CC] text-[#0052CC]'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {step.status === 'done' ? (
                    <Check className="w-3 h-3" strokeWidth={2.75} />
                  ) : step.status === 'active' ? (
                    <span className="w-2 h-2 rounded-full bg-[#0052CC]" />
                  ) : (
                    <Mail className="w-2.5 h-2.5" />
                  )}
                </span>

                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#0B1220] leading-snug">
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {step.detail}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${
                    step.status === 'done'
                      ? 'bg-emerald-50 text-emerald-700'
                      : step.status === 'active'
                      ? 'bg-[#EFF6FF] text-[#0052CC]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {step.badge}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-2.5 pt-1"
        >
          <Link
            href="/auth/login"
            className="group w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2 active:scale-[0.99]"
          >
            <span>Go to Login</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/"
            className="w-full h-11 rounded-full bg-[#F7F7F5] hover:bg-[#EFEFEA] border border-black/[0.07] text-[#0B1220] text-sm font-semibold transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </motion.div>
      </div>
    </AuthLayout>
  )
}
