export type AvatarFrameCategory = 'ring' | 'illustrated'
export type FrameDbRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC'

export interface AvatarFrameSpec {
  key: string
  name: string
  category: AvatarFrameCategory
  rarity: string
  dbRarity: FrameDbRarity
  levelRequired: number
  /** CSS border/shadow classes used when category === 'ring' */
  ringStyle?: string
  /** Transparent RGBA frame PNG served from public/frames/ when category === 'illustrated' */
  imageUrl?: string
  /** Percentage of the frame container occupied by the circular inner avatar */
  avatarScalePct?: number
  description?: string
}

export const AVATAR_FRAMES: AvatarFrameSpec[] = [
  {
    key: '',
    name: 'Default Ring',
    category: 'ring',
    rarity: 'Starter',
    dbRarity: 'COMMON',
    levelRequired: 1,
    ringStyle: 'border-4 border-[#ECEDEF] dark:border-white/15',
    description: 'Clean minimal border included with every account.',
  },
  // Special Illustrated Collector Frames (sourced from frontend/assets/avatar-frames/)
  {
    key: 'tidal-otter-frame',
    name: 'Tidal Breeze',
    category: 'illustrated',
    rarity: 'Rare',
    dbRarity: 'RARE',
    levelRequired: 1,
    imageUrl: '/frames/tidal-otter.png',
    avatarScalePct: 73,
    description: 'Coastal otter waves and ocean bubbles collector frame.',
  },
  {
    key: 'festival-lion-frame',
    name: 'Festival Lion',
    category: 'illustrated',
    rarity: 'Epic',
    dbRarity: 'EPIC',
    levelRequired: 1,
    imageUrl: '/frames/festival-lion.png',
    avatarScalePct: 70,
    description: 'Celebratory lion dance & lantern crest collector frame.',
  },
  {
    key: 'bluebells-frame',
    name: 'Bioluminescent Bluebells',
    category: 'illustrated',
    rarity: 'Rare',
    dbRarity: 'RARE',
    levelRequired: 1,
    imageUrl: '/frames/bioluminescent-bluebells.png',
    avatarScalePct: 77,
    description: 'Luminous night-blooming vine and starlight petals.',
  },
  {
    key: 'crafter-frame',
    name: 'Master Crafter',
    category: 'illustrated',
    rarity: 'Epic',
    dbRarity: 'EPIC',
    levelRequired: 1,
    imageUrl: '/frames/crafter-forge.png',
    avatarScalePct: 73,
    description: 'Bronze artisan ring with forge hammer emblem.',
  },
  {
    key: 'wonderpainter-frame',
    name: 'Solar Wonderpainter',
    category: 'illustrated',
    rarity: 'Legendary',
    dbRarity: 'LEGENDARY',
    levelRequired: 1,
    imageUrl: '/frames/wonderpainter-solar.png',
    avatarScalePct: 73,
    description: 'Gilded celestial compass and solar starlight crest.',
  },
  // Level-Milestone Ring Frames
  {
    key: 'bronze-frame',
    name: 'Bronze Ring',
    category: 'ring',
    rarity: 'Common',
    dbRarity: 'COMMON',
    levelRequired: 5,
    ringStyle: 'border-[5px] border-[#CD7F32] shadow-[0_0_14px_rgba(205,127,50,0.3)]',
    description: 'Unlocked at Level 5.',
  },
  {
    key: 'silver-frame',
    name: 'Silver Crest',
    category: 'ring',
    rarity: 'Rare',
    dbRarity: 'RARE',
    levelRequired: 10,
    ringStyle: 'border-[5px] border-[#C0C0C0] shadow-[0_0_14px_rgba(192,192,192,0.35)]',
    description: 'Unlocked at Level 10.',
  },
  {
    key: 'gold-frame',
    name: 'Gold Halo',
    category: 'ring',
    rarity: 'Epic',
    dbRarity: 'EPIC',
    levelRequired: 20,
    ringStyle: 'border-[5px] border-[#EAB308] shadow-[0_0_16px_rgba(234,179,8,0.4)]',
    description: 'Unlocked at Level 20.',
  },
  {
    key: 'platinum-frame',
    name: 'Platinum Edge',
    category: 'ring',
    rarity: 'Legendary',
    dbRarity: 'LEGENDARY',
    levelRequired: 30,
    ringStyle: 'border-[5px] border-[#818CF8] shadow-[0_0_18px_rgba(129,140,248,0.42)]',
    description: 'Unlocked at Level 30.',
  },
  {
    key: 'diamond-frame',
    name: 'Diamond Aura',
    category: 'ring',
    rarity: 'Legendary',
    dbRarity: 'LEGENDARY',
    levelRequired: 40,
    ringStyle: 'border-[5px] border-[#06B6D4] shadow-[0_0_18px_rgba(6,182,212,0.45)]',
    description: 'Unlocked at Level 40.',
  },
  {
    key: 'legendary-frame',
    name: 'Solar Crown',
    category: 'ring',
    rarity: 'Mythic',
    dbRarity: 'MYTHIC',
    levelRequired: 50,
    ringStyle:
      'border-[5px] border-[#EF4444] ring-2 ring-[#F97316] shadow-[0_0_20px_rgba(239,68,68,0.5)]',
    description: 'Unlocked at Level 50.',
  },
]

export const ILLUSTRATED_AVATAR_FRAMES = AVATAR_FRAMES.filter(
  (frame) => frame.category === 'illustrated'
)

export const RING_AVATAR_FRAMES = AVATAR_FRAMES.filter((frame) => frame.category === 'ring')

export function getAvatarFrameSpec(frameKey?: string | null): AvatarFrameSpec {
  if (!frameKey) return AVATAR_FRAMES[0]
  return AVATAR_FRAMES.find((frame) => frame.key === frameKey) || AVATAR_FRAMES[0]
}
