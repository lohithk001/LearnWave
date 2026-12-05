'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { SettingsView } from '@/frontend/admin/components/SettingsView'

export default function AdminSettingsPage() {
  return (
    <AdminPageShell>
      <SettingsView />
    </AdminPageShell>
  )
}
