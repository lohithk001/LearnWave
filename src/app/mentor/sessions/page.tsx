'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorSessions } from '@/frontend/mentors/components/MentorSessions'

export default function MentorSessionsPage() {
  return (
    <MentorPageShell>
      <MentorSessions />
    </MentorPageShell>
  )
}
