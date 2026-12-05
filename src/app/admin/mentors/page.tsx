'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { MentorsView } from '@/frontend/admin/components/MentorsView'

export default function AdminMentorsPage() {
  return (
    <AdminPageShell>
      <MentorsView />
    </AdminPageShell>
  )
}
