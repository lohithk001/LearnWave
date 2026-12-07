'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorMessages } from '@/frontend/mentors/components/MentorMessages'

export default function MentorMessagesPage() {
  return (
    <MentorPageShell fullHeight>
      <MentorMessages />
    </MentorPageShell>
  )
}
