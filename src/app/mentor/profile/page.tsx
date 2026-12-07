'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorProfile } from '@/frontend/mentors/components/MentorProfile'

export default function MentorProfilePage() {
  return (
    <MentorPageShell>
      <MentorProfile />
    </MentorPageShell>
  )
}
