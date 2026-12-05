'use client'

import React from 'react'
import { AdminPageShell } from '@/frontend/admin/components/AdminPageShell'
import { AnalyticsView } from '@/frontend/admin/components/AnalyticsView'

export default function AdminAnalyticsPage() {
  return (
    <AdminPageShell>
      <AnalyticsView />
    </AdminPageShell>
  )
}
