'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { AnnouncementsView } from '@/frontend/admin/components/AnnouncementsView'

export default function AdminAnnouncementsPage() {
  return (
    <AdminPageShell>
      <AnnouncementsView />
    </AdminPageShell>
  )
}
