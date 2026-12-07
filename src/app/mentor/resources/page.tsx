'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorResources } from '@/frontend/mentors/components/MentorResources'

export default function MentorResourcesPage() {
  return (
    <MentorPageShell>
      <MentorResources />
    </MentorPageShell>
  )
}
