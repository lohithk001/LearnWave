'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorSettings } from '@/frontend/mentors/components/MentorSettings'

export default function MentorSettingsPage() {
  return (
    <MentorPageShell>
      <MentorSettings />
    </MentorPageShell>
  )
}
