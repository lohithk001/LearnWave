import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'
import { getTokenFromRequest, verifyToken } from '@/backend/lib/auth'
import { xpForLevel } from '@/frontend/lib/xp-config'

export interface LeaderboardEntryDTO {
  rank: number
  userId: string
  name: string
  xp: number
  totalXpEarned: number
  level: number
  streak: number
  bestStreak: number
  branch: string | null
  semester: number | null
  college: string | null
  equippedTitle: string | null
  equippedFrame: string | null
  avatar: string | null
  isMe: boolean
}

function mapProgressRow(
  row: any,
  rank: number,
  viewerId: string | null,
  overrideXp?: number
): LeaderboardEntryDTO {
  const u = row.users
  const profile = u?.user_profiles
  const name = profile
    ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Student Scholar'
    : 'Student Scholar'

  const equippedAvatar = u?.user_avatars?.[0]?.avatars?.image_url || null
  const avatar = profile?.avatar_url || equippedAvatar || null
  const equippedFrame = u?.user_cosmetics?.[0]?.cosmetics?.key || null

  return {
    rank,
    userId: row.user_id,
    name,
    xp: typeof overrideXp === 'number' ? overrideXp : Number(row.xp || 0),
    totalXpEarned: Number(row.total_xp_earned ?? row.xp ?? 0),
    level: Number(row.level || u?.user_progress?.level || 1),
    streak: Number(u?.user_streak?.current_streak || 0),
    bestStreak: Number(u?.user_streak?.best_streak || 0),
    branch: profile?.branch || null,
    semester: profile?.semester || null,
    college: profile?.college || null,
    equippedTitle: profile?.equipped_title || null,
    equippedFrame,
    avatar,
    isMe: Boolean(viewerId && row.user_id === viewerId),
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') || 'global'
    const branchParam = searchParams.get('branch')?.trim() || ''
    const semesterStr = searchParams.get('semester')?.trim() || ''
    const search = searchParams.get('search')?.trim().toLowerCase() || ''
    const semester = semesterStr && semesterStr !== 'all' ? parseInt(semesterStr, 10) : undefined

    let viewerId: string | null = null
    try {
      const token = getTokenFromRequest(req)
      if (token) {
        const decoded = await verifyToken(token)
        if (decoded?.userId) viewerId = String(decoded.userId)
      }
    } catch {
      // Unauthenticated public read allowed gracefully
    }

    const userInclude = {
      select: {
        id: true,
        role: true,
        user_profiles: {
          select: {
            first_name: true,
            last_name: true,
            branch: true,
            semester: true,
            college: true,
            avatar_url: true,
            equipped_title: true,
          },
        },
        user_streak: {
          select: {
            current_streak: true,
            best_streak: true,
          },
        },
        user_progress: {
          select: {
            xp: true,
            level: true,
            total_xp_earned: true,
          },
        },
        user_avatars: {
          where: { equipped: true },
          include: { avatars: true },
        },
        user_cosmetics: {
          where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
          include: { cosmetics: { select: { key: true } } },
        },
      },
    }

    const profileFilter: Record<string, unknown> = {}
    if (semester && !Number.isNaN(semester)) {
      profileFilter.semester = semester
    }
    if (type === 'branch' && branchParam && branchParam.toUpperCase() !== 'ALL') {
      profileFilter.branch = { contains: branchParam, mode: 'insensitive' }
    }

    let entries: LeaderboardEntryDTO[] = []
    let modeSource: 'snapshot' | 'live' = 'live'

    if (type === 'monthly') {
      const now = new Date()
      const whereMonthly: Record<string, unknown> = {
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      }
      if (Object.keys(profileFilter).length > 0) {
        whereMonthly.users = { user_profiles: profileFilter }
      }

      const monthlyRows = await db.leaderboard_entry.findMany({
        where: whereMonthly,
        take: 50,
        orderBy: { xp: 'desc' },
        include: { users: userInclude },
      })

      if (monthlyRows.length > 0) {
        modeSource = 'snapshot'
        entries = monthlyRows.map((row, idx) =>
          mapProgressRow(row, row.rank || idx + 1, viewerId, row.xp)
        )
      }
    }

    if (entries.length === 0) {
      const whereProgress: Record<string, unknown> = {
        users: {
          role: 'STUDENT',
          ...(Object.keys(profileFilter).length > 0 ? { user_profiles: profileFilter } : {}),
        },
      }

      const progressRows = await db.user_progress.findMany({
        where: whereProgress,
        take: 100,
        orderBy: [{ xp: 'desc' }, { level: 'desc' }],
        include: { users: userInclude },
      })

      entries = progressRows.map((row, idx) => mapProgressRow(row, idx + 1, viewerId))
    }

    const availableBranches = Array.from(
      new Set(entries.map((e) => e.branch).filter((b): b is string => Boolean(b)))
    ).sort()

    const totalScholars = entries.length

    let myStanding: (LeaderboardEntryDTO & {
      nextLevelXp: number
      levelProgress: number
      xpToNextRank: number | null
    }) | null = null

    if (viewerId) {
      const existingIndex = entries.findIndex((e) => e.userId === viewerId)
      if (existingIndex !== -1) {
        const self = entries[existingIndex]
        const above = existingIndex > 0 ? entries[existingIndex - 1] : null
        const curStart = xpForLevel(self.level)
        const nextXp = xpForLevel(self.level + 1)
        const pct =
          nextXp > curStart
            ? Math.min(100, Math.max(0, Math.round(((self.xp - curStart) / (nextXp - curStart)) * 100)))
            : 100
        myStanding = {
          ...self,
          nextLevelXp: nextXp,
          levelProgress: pct,
          xpToNextRank: above ? Math.max(0, above.xp - self.xp + 1) : 0,
        }
      } else {
        // Viewer falls outside active cohort filter or has no progress row yet
        const [selfProg, selfUser] = await Promise.all([
          db.user_progress.findUnique({ where: { user_id: viewerId } }),
          db.users.findUnique({
            where: { id: viewerId },
            include: {
              user_profiles: true,
              user_streak: true,
              user_cosmetics: {
                where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
                include: { cosmetics: { select: { key: true } } },
              },
            },
          }),
        ])
        if (selfUser) {
          const xp = Number(selfProg?.xp || 0)
          const level = Number(selfProg?.level || 1)
          const curStart = xpForLevel(level)
          const nextXp = xpForLevel(level + 1)
          const pct =
            nextXp > curStart
              ? Math.min(100, Math.max(0, Math.round(((xp - curStart) / (nextXp - curStart)) * 100)))
              : 100
          myStanding = {
            rank: 0,
            userId: viewerId,
            name: selfUser.user_profiles
              ? `${selfUser.user_profiles.first_name} ${selfUser.user_profiles.last_name}`.trim()
              : selfUser.email.split('@')[0],
            xp,
            totalXpEarned: Number(selfProg?.total_xp_earned || xp),
            level,
            streak: Number(selfUser.user_streak?.current_streak || 0),
            bestStreak: Number(selfUser.user_streak?.best_streak || 0),
            branch: selfUser.user_profiles?.branch || null,
            semester: selfUser.user_profiles?.semester || null,
            college: selfUser.user_profiles?.college || null,
            equippedTitle: selfUser.user_profiles?.equipped_title || null,
            equippedFrame: selfUser.user_cosmetics?.[0]?.cosmetics?.key || null,
            avatar: selfUser.user_profiles?.avatar_url || null,
            isMe: true,
            nextLevelXp: nextXp,
            levelProgress: pct,
            xpToNextRank: entries.length > 0 ? Math.max(1, entries[entries.length - 1].xp - xp + 1) : null,
          }
        }
      }
    }

    const filtered = search
      ? entries.filter((e) => {
          const hay = [e.name, e.branch, e.college, e.equippedTitle]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          return hay.includes(search)
        })
      : entries

    return NextResponse.json({
      success: true,
      source: modeSource,
      totalScholars,
      availableBranches,
      myStanding,
      leaderboard: filtered.slice(0, 50),
    })
  } catch (error) {
    console.error('Leaderboard API error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch leaderboard',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
