'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorEarnings } from '@/frontend/mentors/components/MentorEarnings'

export default function MentorEarningsPage() {
  return (
    <MentorPageShell>
      <MentorEarnings />
    </MentorPageShell>
  )
}
