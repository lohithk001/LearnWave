'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorDashboard } from '@/frontend/mentors/components/MentorDashboard'

export default function MentorDashboardPage() {
  return (
    <MentorPageShell>
      <MentorDashboard />
    </MentorPageShell>
  )
}
