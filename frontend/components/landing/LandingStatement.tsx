'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion, MotionValue } from 'framer-motion'

const STATEMENT =
  'Students spend more time hunting through broken drive links and silent group chats than actually studying. LearnWave replaces that friction with one shared academic home.'

function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string
  progress: MotionValue<number>
  range: [number, number]
}) {
  const opacity = useTransform(progress, range, [0.22, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em]">
      {word}
    </motion.span>
  )
}

export function LandingStatement() {
  const containerRef = useRef<HTMLElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.78', 'end 0.55'],
  })

  const words = STATEMENT.split(' ')
  const wavePath = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section
      ref={containerRef}
      id="about"
      className="bg-white dark:bg-[#090D16] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-36 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors"
    >
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-32">
          <h2 className="text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8]">
            Why LearnWave exists
          </h2>
          <svg
            viewBox="0 0 240 32"
            fill="none"
            className="w-40 h-auto"
            aria-hidden="true"
          >
            <path
              d="M2 16 C 32 2, 62 30, 92 16 C 122 2, 152 30, 182 16 C 212 2, 228 24, 238 16"
              stroke="currentColor"
              strokeOpacity="0.15"
              strokeWidth="2"
            />
            <motion.path
              d="M2 16 C 32 2, 62 30, 92 16 C 122 2, 152 30, 182 16 C 212 2, 228 24, 238 16"
              stroke="#0052CC"
              strokeWidth="2.5"
              style={shouldReduceMotion ? undefined : { pathLength: wavePath }}
            />
          </svg>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
            Built first for VTU students starting at a single campus, designed to
            connect entire college communities.
          </p>
        </div>

        <div className="lg:col-span-8">
          <p
            className="font-bold tracking-[-0.03em] leading-[1.15]"
            style={{ fontSize: 'clamp(1.75rem, 3.6vw, 3rem)' }}
          >
            {shouldReduceMotion
              ? STATEMENT
              : words.map((word, i) => {
                  const start = i / words.length
                  const end = start + 1 / words.length
                  return (
                    <ScrubWord
                      key={`${word}-${i}`}
                      word={word}
                      progress={scrollYProgress}
                      range={[start, end]}
                    />
                  )
                })}
          </p>
        </div>
      </div>
    </section>
  )
}
