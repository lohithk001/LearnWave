import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const ACADEMIC_PILLARS = [
  {
    label: 'Module-by-module notes',
    detail:
      'Organized around VTU 2022 and 2025 schemes, branch codes, and semesters so you always find the right syllabus.',
  },
  {
    label: 'Previous question papers',
    detail:
      'Access past exam papers alongside peer-verified solutions and module checklists before internals and finals.',
  },
  {
    label: 'AI document study chat',
    detail:
      'Ask questions directly against uploaded PDFs to summarize long modules, clarify derivations, or practice quizzes.',
  },
]

export function LandingAcademics() {
  return (
    <section
      id="academics"
      className="bg-[#F5F8FC] dark:bg-[#0F172A] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors"
    >
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
          <span className="text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8]">
            Academic ecosystem
          </span>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.08]"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            Every subject, structured for the way exams actually work.
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Explore notes, question papers, and collaborative study materials
            filtered by your branch and semester.
          </p>
          <div className="pt-2">
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0052CC] dark:text-[#38BDF8] hover:underline"
            >
              Open public resource library
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10">
          {ACADEMIC_PILLARS.map((item) => (
            <div key={item.label} className="py-8 space-y-2.5">
              <h3 className="text-xl font-bold">{item.label}</h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
