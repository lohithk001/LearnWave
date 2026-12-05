'use client'

interface ClerkErrorItem {
  code?: string
  longMessage?: string
  message?: string
}

interface ClerkErrorShape {
  errors?: ClerkErrorItem[]
}

export function extractClerkError(err: unknown, fallback: string): string {
  const e = err as ClerkErrorShape
  return e?.errors?.[0]?.longMessage || e?.errors?.[0]?.message || fallback
}

export function isSessionExistsError(err: unknown): boolean {
  const e = err as ClerkErrorShape
  if (!Array.isArray(e?.errors)) return false
  return e.errors.some(
    (item) =>
      item?.code === 'session_exists' ||
      /already signed in/i.test(item?.message || '') ||
      /already signed in/i.test(item?.longMessage || '')
  )
}

export async function runWithFreshClerkSession<T>({
  isSignedIn,
  signOut,
  task,
}: {
  isSignedIn?: boolean
  signOut: (callback?: () => void) => Promise<void>
  task: () => Promise<T>
}): Promise<T> {
  const clearPreviousSession = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    await signOut(() => {})
  }

  if (isSignedIn) {
    await clearPreviousSession()
  }

  try {
    return await task()
  } catch (err) {
    if (isSessionExistsError(err)) {
      await clearPreviousSession()
      return await task()
    }
    throw err
  }
}
