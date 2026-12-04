'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

const STEPS = [
  {
    step: '1',
    title: 'Create your student or mentor profile',
    desc: 'Select your college, branch, and semester so your workspace matches your syllabus from day one.',
  },
  {
    step: '2',
    title: 'Discover notes and your campus community',
    desc: 'Browse module notes, solved question papers, and discussions shared across your department.',
  },
  {
    step: '3',
    title: 'Learn together and grow with mentors',
    desc: 'Ask questions in peer threads, use AI document chat, and book 1-on-1 mentorship sessions.',
  },
]

export function LandingHowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.75', 'end 0.65'],
  })

  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <section
      ref={ref}
      className="bg-white dark:bg-[#090D16] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors"
    >
      <div className="max-w-[1160px] mx-auto space-y-14">
        <div className="max-w-xl space-y-3">
          <span className="text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8]">
            How LearnWave works
          </span>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            From sign-up to your first study session in minutes.
          </h2>
        </div>

        {/* Scroll-linked Progress Bar */}
        <div className="h-[2px] w-full bg-slate-200 dark:bg-white/10 overflow-hidden rounded-full">
          <motion.div
            style={shouldReduceMotion ? { width: '100%' } : { width: progressWidth }}
            className="h-full bg-[#0052CC]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {STEPS.map((item) => (
            <div key={item.step} className="space-y-3">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0052CC]/10 text-[#0052CC] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] text-xs font-bold">
                {item.step}
              </div>
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
