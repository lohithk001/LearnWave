'use client'

export interface SyncedUserPayload {
  id: string
  email: string
  name: string
  role: string
  branch?: string
  semester?: number
  college?: string
  mentorPending?: boolean
  needsOnboarding?: boolean
}

export type SyncResolution =
  | { ok: true; destination: string }
  | { ok: false; error: string }

function getDestinationForUser(user: SyncedUserPayload): string {
  const role = user.role
  if (role === 'ADMIN' || role === 'COLLEGE_ADMIN' || role === 'SUPER_ADMIN') {
    return '/admin'
  }
  if (role === 'MENTOR') {
    return '/mentor/dashboard'
  }
  if (user.mentorPending) {
    return '/auth/mentor-success'
  }
  if (user.needsOnboarding) {
    return '/onboarding'
  }
  return '/student'
}

export async function resolvePostLoginDestination(
  onAuthenticated?: (token: string, user: SyncedUserPayload) => void,
  maxAttempts = 3
): Promise<SyncResolution> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      })

      if (res.status === 401 && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 350 * attempt))
        continue
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        return {
          ok: false,
          error: errData?.error || 'Could not sync your account. Please sign in again.',
        }
      }

      const data = await res.json()
      if (data?.token && data?.user && onAuthenticated) {
        onAuthenticated(data.token, data.user)
      }

      if (!data?.user) {
        return { ok: false, error: 'Account profile missing. Please sign in again.' }
      }

      return {
        ok: true,
        destination: getDestinationForUser(data.user as SyncedUserPayload),
      }
    } catch {
      if (attempt === maxAttempts) {
        return {
          ok: false,
          error: 'Network error while preparing your workspace. Please try again.',
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 350 * attempt))
    }
  }

  return {
    ok: false,
    error: 'Session verification timed out. Please sign in again.',
  }
}
