'use client'

import React from 'react'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorStudents } from '@/frontend/mentors/components/MentorStudents'

export default function MentorStudentsPage() {
  return (
    <MentorPageShell>
      <MentorStudents />
    </MentorPageShell>
  )
}
