import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { clerkMiddleware } from '@clerk/nextjs/server'
import { verifyToken, isAdminRole } from '@/backend/lib/auth'

let cachedMaintenance: {
  all: boolean
  student: boolean
  mentor: boolean
  admin: boolean
} | null = null
let cacheExpiry = 0
const CACHE_TTL_MS = 30000

export const proxy = clerkMiddleware(async (auth, request: NextRequest) => {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico)$/)
  ) {
    return NextResponse.next()
  }

  const { userId: clerkUserId } = await auth()
  const token = request.cookies.get('token')?.value
  const decodedToken = token ? await verifyToken(token) : null
  const isAuthenticated = Boolean(clerkUserId || decodedToken)

  const bypassCookie = request.cookies.get('bypass_maintenance')?.value === 'true'
  const hasBypassParam = request.nextUrl.searchParams.get('bypass') === process.env.JWT_SECRET
  const isBypassed = bypassCookie || hasBypassParam

  if (hasBypassParam) {
    const url = new URL(request.url)
    url.searchParams.delete('bypass')
    const redirectResponse = NextResponse.redirect(url)
    redirectResponse.cookies.set('bypass_maintenance', 'true', { maxAge: 3600, path: '/' })
    return redirectResponse
  }

  let maintenanceMode = false
  let studentMaintenance = false
  let mentorMaintenance = false
  let adminMaintenance = false
  const now = Date.now()

  if (cachedMaintenance !== null && now < cacheExpiry) {
    maintenanceMode = cachedMaintenance.all
    studentMaintenance = cachedMaintenance.student
    mentorMaintenance = cachedMaintenance.mentor
    adminMaintenance = cachedMaintenance.admin
  } else {
    try {
      const baseUrl = request.nextUrl.origin
      const res = await fetch(`${baseUrl}/api/settings/public`, { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        maintenanceMode = data.maintenanceMode
        studentMaintenance = data.studentMaintenanceMode
        mentorMaintenance = data.mentorMaintenanceMode
        adminMaintenance = data.adminMaintenanceMode
        cachedMaintenance = {
          all: maintenanceMode,
          student: studentMaintenance,
          mentor: mentorMaintenance,
          admin: adminMaintenance,
        }
        cacheExpiry = now + CACHE_TTL_MS
      }
    } catch (error) {
      console.error('Failed to fetch maintenance mode status in proxy:', error)
      if (cachedMaintenance !== null) {
        maintenanceMode = cachedMaintenance.all
        studentMaintenance = cachedMaintenance.student
        mentorMaintenance = cachedMaintenance.mentor
        adminMaintenance = cachedMaintenance.admin
      }
    }
  }

  if (pathname !== '/maintenance') {
    let shouldRedirect = false
    if (maintenanceMode && !isAdminRole(decodedToken?.role)) {
      shouldRedirect = true
    }
    if (studentMaintenance && pathname.startsWith('/student') && !isAdminRole(decodedToken?.role)) {
      shouldRedirect = true
    }
    if (mentorMaintenance && pathname.startsWith('/mentor') && !isAdminRole(decodedToken?.role)) {
      shouldRedirect = true
    }
    if (adminMaintenance && pathname.startsWith('/admin') && !isBypassed) {
      shouldRedirect = true
    }
    if (shouldRedirect) {
      return NextResponse.redirect(new URL('/maintenance', request.url))
    }
  }

  const isAnyMaintenanceActive =
    maintenanceMode || studentMaintenance || mentorMaintenance || adminMaintenance
  if (pathname === '/maintenance') {
    if (!isAnyMaintenanceActive || (adminMaintenance && isBypassed && isAdminRole(decodedToken?.role))) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  const protectedRoutes = ['/admin', '/student', '/mentor', '/profile', '/onboarding']
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  if (decodedToken) {
    if (pathname.startsWith('/admin') && !isAdminRole(decodedToken.role)) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    if (pathname.startsWith('/mentor') && decodedToken.role !== 'MENTOR') {
      return NextResponse.redirect(new URL('/', request.url))
    }
    if (pathname.startsWith('/student') && decodedToken.role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
