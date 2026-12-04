'use client'

import React, { useState, useEffect } from 'react'
import { Sun, Moon } from 'lucide-react'

export function LandingThemeToggler() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    setIsDark(root.classList.contains('dark'))
  }, [])

  const toggleTheme = () => {
    const root = document.documentElement
    const next = !isDark
    root.classList.toggle('dark', next)
    setIsDark(next)
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="fixed top-4 right-5 z-50 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/75 dark:bg-[#0F172A]/75 text-[#0B1220] dark:text-[#F8FAFC] backdrop-blur-xl border border-slate-900/10 dark:border-white/15 shadow-[0_4px_20px_rgba(11,18,32,0.08)] hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
    >
      {isDark ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  )
}
