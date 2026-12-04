'use client'

import React, { useState } from 'react'
import { ArrowUp } from 'lucide-react'

const SAMPLE_THREADS = [
  {
    id: 't1',
    branch: 'Computer Science · Sem 6',
    title: 'OS Deadlock & Scheduling Numericals Checklist',
    body: 'Compiled Banker’s algorithm and SRTF scheduling problems from the last four VTU papers into one printable sheet.',
    votes: 24,
    replies: 6,
  },
  {
    id: 't2',
    branch: 'Electronics · Sem 4',
    title: 'Microcontroller Lab Pinouts & Interfacing Notes',
    body: 'Updated Keil setup steps and stepper motor diagrams for this semester’s internal lab evaluation.',
    votes: 15,
    replies: 9,
  },
]

export function LandingCommunity() {
  const [voted, setVoted] = useState<Record<string, boolean>>({})

  return (
    <section
      id="community"
      className="bg-white dark:bg-[#090D16] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors"
    >
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
          {SAMPLE_THREADS.map((item) => {
            const active = !!voted[item.id]
            return (
              <article
                key={item.id}
                className="p-6 rounded-2xl bg-[#F5F8FC] dark:bg-[#0F172A] border border-slate-200/80 dark:border-white/10 flex items-start justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="text-[#0052CC] dark:text-[#38BDF8] font-semibold">
                      {item.branch}
                    </span>
                    <span>Illustrative post</span>
                  </div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.body}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                    {item.replies} peer replies
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setVoted((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  aria-pressed={active}
                  className={`shrink-0 w-12 py-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] ${
                    active
                      ? 'bg-[#0052CC] text-white border-[#0052CC]'
                      : 'bg-white dark:bg-[#111827] text-[#0B1220] dark:text-white border-slate-200 dark:border-white/15 hover:border-[#0052CC]'
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5 mb-0.5" aria-hidden="true" />
                  <span>{item.votes + (active ? 1 : 0)}</span>
                </button>
              </article>
            )
          })}
        </div>

        <div className="lg:col-span-5 space-y-5 order-1 lg:order-2">
          <span className="text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8]">
            Student communities
          </span>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            Built around your college and department.
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Discuss difficult modules, share exam checklists, follow college
            circulars, and stay connected with peers across batches.
          </p>
        </div>
      </div>
    </section>
  )
}
