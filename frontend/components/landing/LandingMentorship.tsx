'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'

const TRACKS = [
  {
    id: 'core',
    title: 'Core subjects & lab preparation',
    summary:
      'Get 1-on-1 walkthroughs for tough VTU modules, lab viva questions, and internal exam strategies.',
    slots: ['Thu, 6:30 PM', 'Sat, 11:00 AM'],
  },
  {
    id: 'internships',
    title: 'Internships & placement readiness',
    summary:
      'Review resumes, refine project portfolios, and practice technical interviews with experienced mentors.',
    slots: ['Fri, 5:00 PM', 'Sun, 4:00 PM'],
  },
  {
    id: 'projects',
    title: 'Mini-projects & final-year capstones',
    summary:
      'Scope real problem statements, choose clean architectures, and prepare project reviews with confidence.',
    slots: ['Wed, 7:00 PM', 'Sat, 3:00 PM'],
  },
]

export function LandingMentorship() {
  const [selectedId, setSelectedId] = useState('core')
  const active = TRACKS.find((t) => t.id === selectedId) ?? TRACKS[0]

  return (
    <section
      id="mentorship"
      className="bg-[#F5F8FC] dark:bg-[#0F172A] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors"
    >
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 space-y-6">
          <span className="text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8]">
            Mentorship
          </span>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            Direct guidance from people ahead on the same path.
          </h2>

          <div className="space-y-2 pt-2">
            {TRACKS.map((track) => {
              const isSelected = track.id === selectedId
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedId(track.id)}
                  className={`w-full text-left px-5 py-4 rounded-xl border transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-white dark:bg-[#111827] border-[#0052CC] shadow-xs'
                      : 'bg-transparent border-slate-200 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="text-base font-semibold">{track.title}</span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#0052CC] dark:text-[#38BDF8]" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-white/10 rounded-2xl p-8 space-y-6 shadow-[0_20px_50px_-20px_rgba(11,18,32,0.08)]">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Illustrative session preview
          </div>
          <h3 className="text-2xl font-bold">{active.title}</h3>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {active.summary}
          </p>
          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Example mentor availability
            </div>
            <div className="flex flex-wrap gap-2">
              {active.slots.map((slot) => (
                <span
                  key={slot}
                  className="px-3.5 py-2 rounded-lg bg-[#F5F8FC] dark:bg-[#0B1220] border border-slate-200 dark:border-white/10 text-xs font-semibold"
                >
                  {slot}
                </span>
              ))}
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/10">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8] hover:underline"
            >
              Join as a student or mentor
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
