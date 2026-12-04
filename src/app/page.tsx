import React from 'react'
import { LandingNav } from '@/frontend/components/landing/LandingNav'
import { LandingThemeToggler } from '@/frontend/components/landing/LandingThemeToggler'
import { LandingHero } from '@/frontend/components/landing/LandingHero'
import { LandingStatement } from '@/frontend/components/landing/LandingStatement'
import { LandingAcademics } from '@/frontend/components/landing/LandingAcademics'
import { LandingCommunity } from '@/frontend/components/landing/LandingCommunity'
import { LandingMentorship } from '@/frontend/components/landing/LandingMentorship'
import { LandingHowItWorks } from '@/frontend/components/landing/LandingHowItWorks'
import { LandingConversion } from '@/frontend/components/landing/LandingConversion'
import { LandingFooter } from '@/frontend/components/landing/LandingFooter'

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#0B1220] dark:bg-[#090D16] dark:text-[#F8FAFC] transition-colors duration-300 selection:bg-[#0052CC] selection:text-white">
      <LandingNav />
      <LandingThemeToggler />
      <main>
        <LandingHero />
        <LandingStatement />
        <LandingAcademics />
        <LandingCommunity />
        <LandingMentorship />
        <LandingHowItWorks />
        <LandingConversion />
      </main>
      <LandingFooter />
    </div>
  )
}
