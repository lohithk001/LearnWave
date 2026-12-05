'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { ResourcesView } from '@/frontend/admin/components/ResourcesView'

export default function AdminResourcesPage() {
  return (
    <AdminPageShell>
      <ResourcesView />
    </AdminPageShell>
  )
}
