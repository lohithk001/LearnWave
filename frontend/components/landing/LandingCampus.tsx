'use client'

import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const CAMPUS_ROWS = [
  {
    code: 'INSTITUTION',
    title: 'College-specific spaces',
    desc: 'Connect with students from your own institution and batch.',
  },
  {
    code: 'DEPARTMENT',
    title: 'Branch-level sharing',
    desc: 'Exchange lab manuals, internal circulars, and project ideas.',
  },
  {
    code: 'EVENTS',
    title: 'Academic events & sessions',
    desc: 'Stay updated on workshops, hackathons, and mentor-led sessions.',
  },
]

export function LandingCampus() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section className="bg-white text-[#14181F] py-24 sm:py-32 px-5 sm:px-8 border-t border-[#14181F]/15">
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#2D5A4C]">
            04 · Connected Campus
          </span>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.04]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Built around your
            <br />
            college &amp; branch.
          </h2>
          <p className="text-[#5A6270] text-base leading-relaxed max-w-md">
            Every VTU campus has its own rhythm. LearnWave brings department
            peers, circulars, and study groups into one shared space.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#14181F]/15 border-y border-[#14181F]/15">
          {CAMPUS_ROWS.map((row, i) => (
            <motion.div
              key={row.code}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline"
            >
              <span className="sm:col-span-3 text-[11px] font-mono tracking-widest text-[#D95D39]">
                {row.code}
              </span>
              <h3 className="sm:col-span-4 text-lg font-bold text-[#14181F]">
                {row.title}
              </h3>
              <p className="sm:col-span-5 text-sm text-[#5A6270] leading-relaxed">
                {row.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
