'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { SessionsView } from '@/frontend/admin/components/SessionsView'

export default function AdminSessionsPage() {
  return (
    <AdminPageShell>
      <SessionsView />
    </AdminPageShell>
  )
}
