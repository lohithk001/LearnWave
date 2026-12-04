import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function LandingConversion() {
  return (
    <section className="bg-[#F5F8FC] dark:bg-[#0F172A] text-[#0B1220] dark:text-[#F8FAFC] py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/70 dark:border-white/10 transition-colors">
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-4">
          <h2
            className="font-bold tracking-[-0.035em] leading-[1.05]"
            style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
          >
            Bring your semester into one connected space.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Create your free student or mentor account to explore VTU resources,
            campus threads, and mentorship.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center gap-2 bg-[#0052CC] hover:bg-[#0041A3] text-white px-7 py-3.5 rounded-lg text-sm font-semibold transition-colors w-full sm:w-auto lg:w-64 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            Create your account
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center gap-2 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0B1220] dark:text-white border border-slate-200 dark:border-white/15 px-7 py-3.5 rounded-lg text-sm font-semibold transition-colors w-full sm:w-auto lg:w-64 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  )
}
