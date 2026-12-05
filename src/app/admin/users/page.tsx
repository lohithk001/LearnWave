'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { UsersView } from '@/frontend/admin/components/UsersView'

export default function AdminUsersPage() {
  return (
    <AdminPageShell>
      <UsersView />
    </AdminPageShell>
  )
}
