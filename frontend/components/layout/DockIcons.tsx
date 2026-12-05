import React, { useId } from 'react'

interface DockIconProps {
  className?: string
  size?: number
}

/** Solid rounded pentagon house with centered vertical doorway cutout. */
export function DockHomeIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <rect x="10.9" y="13.4" width="2.2" height="4.2" rx="1.1" fill="black" />
        </mask>
      </defs>
      <path
        mask={`url(#${maskId})`}
        fill="currentColor"
        d="M12 3.2C11.4 3.2 10.8 3.4 10.3 3.75L4.3 8.15C3.48 8.75 3 9.7 3 10.72V18.4C3 19.84 4.16 21 5.6 21H18.4C19.84 21 21 19.84 21 18.4V10.72C21 9.7 20.52 8.75 19.7 8.15L13.7 3.75C13.2 3.4 12.6 3.2 12 3.2Z"
      />
    </svg>
  )
}

/** Overlapping dual orbs with a 4-point sparkle cutout on the foreground orb. */
export function DockDualOrbsIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          {/* Crisp halo separation around foreground orb */}
          <circle cx="9.4" cy="14.6" r="6.4" fill="black" />
        </mask>
      </defs>
      {/* Background orb */}
      <circle cx="15.2" cy="8.8" r="4.8" fill="currentColor" mask={`url(#${maskId})`} />
      {/* Foreground orb with masked 4-point sparkle */}
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.4 9.3C12.33 9.3 14.7 11.67 14.7 14.6C14.7 17.53 12.33 19.9 9.4 19.9C6.47 19.9 4.1 17.53 4.1 14.6C4.1 11.67 6.47 9.3 9.4 9.3ZM9.4 11.95C9.72 13.4 10.6 14.28 12.05 14.6C10.6 14.92 9.72 15.8 9.4 17.25C9.08 15.8 8.2 14.92 6.75 14.6C8.2 14.28 9.08 13.4 9.4 11.95Z"
      />
    </svg>
  )
}

/** Heavy bold ring with subtly organic inner oval cutout. */
export function DockDonutIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <ellipse cx="12" cy="12" rx="3.2" ry="3.85" transform="rotate(-24 12 12)" fill="black" />
        </mask>
      </defs>
      <circle cx="12" cy="12" r="8.1" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}

/** Solid rounded trophy silhouette with centered 5-point star cutout. */
export function DockTrophyIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <path
            fill="black"
            d="M12 6.8L12.76 8.34L14.46 8.59L13.23 9.79L13.52 11.48L12 10.68L10.48 11.48L10.77 9.79L9.54 8.59L11.24 8.34L12 6.8Z"
          />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} fill="currentColor">
        <path d="M6.8 4.2C6.8 3.65 7.25 3.2 7.8 3.2H16.2C16.75 3.2 17.2 3.65 17.2 4.2V10.1C17.2 12.97 14.87 15.3 12 15.3C9.13 15.3 6.8 12.97 6.8 10.1V4.2Z" />
        <path
          d="M6.8 5.2H4.7C3.87 5.2 3.2 5.87 3.2 6.7V7.4C3.2 9.1 4.45 10.5 6.1 10.75L7 10.88"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M17.2 5.2H19.3C20.13 5.2 20.8 5.87 20.8 6.7V7.4C20.8 9.1 19.55 10.5 17.9 10.75L17 10.88"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="10.7" y="14.5" width="2.6" height="3.6" rx="0.8" />
        <rect x="7.6" y="17.8" width="8.8" height="2.6" rx="1.3" />
      </g>
    </svg>
  )
}

/** Solid staggered bento dashboard grid silhouette. */
export function DockBentoIcon({ className = '', size = 19 }: DockIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="3.8" y="3.8" width="7.2" height="16.4" rx="2.2" />
      <rect x="13" y="3.8" width="7.2" height="9.4" rx="2.2" />
      <rect x="13" y="15" width="7.2" height="5.2" rx="2.1" />
    </svg>
  )
}

/** Ascending three-bar progress chart resting on a clean horizontal baseline. */
export function DockBarChartIcon({ className = '', size = 19 }: DockIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="4.5" y="11.8" width="3.7" height="5.4" rx="1.4" />
      <rect x="10.15" y="8.4" width="3.7" height="8.8" rx="1.4" />
      <rect x="15.8" y="4.5" width="3.7" height="12.7" rx="1.4" />
      <rect x="3.6" y="18.8" width="16.8" height="1.7" rx="0.85" />
    </svg>
  )
}

/** Solid softly rounded hexagon with centered circular cutout. */
export function DockSettingsHexIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle cx="12" cy="12" r="3.1" fill="black" />
        </mask>
      </defs>
      <path
        mask={`url(#${maskId})`}
        fill="currentColor"
        d="M11 3.35C11.62 2.99 12.38 2.99 13 3.35L18.9 6.76C19.52 7.12 19.9 7.78 19.9 8.49V15.51C19.9 16.22 19.52 16.88 18.9 17.24L13 20.65C12.38 21.01 11.62 21.01 11 20.65L5.1 17.24C4.48 16.88 4.1 16.22 4.1 15.51V8.49C4.1 7.78 4.48 7.12 5.1 6.76L11 3.35Z"
      />
    </svg>
  )
}

/** Solid overlapping peer silhouettes representing student community circles. */
export function DockCommunityIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle cx="9.2" cy="8.4" r="4.3" fill="black" />
          <path d="M2.5 19.5C2.5 15.8 5.5 13.1 9.2 13.1C12.9 13.1 15.9 15.8 15.9 19.5V20.5H2.5V19.5Z" fill="black" />
        </mask>
      </defs>
      {/* Secondary companion silhouette behind on right */}
      <g mask={`url(#${maskId})`} fill="currentColor" opacity="0.92">
        <circle cx="15.8" cy="9.2" r="2.8" />
        <path d="M11.6 18.6C11.6 15.7 13.6 13.6 16.3 13.6C18.95 13.6 21 15.65 21 18.45C21 19.3 20.3 20 19.45 20H11.6V18.6Z" />
      </g>
      {/* Primary foreground scholar silhouette */}
      <circle cx="9.2" cy="8.4" r="3.2" fill="currentColor" />
      <path
        fill="currentColor"
        d="M3.2 18.4C3.2 15.4 5.85 13.2 9.2 13.2C12.55 13.2 15.2 15.4 15.2 18.4C15.2 19.28 14.48 20 13.6 20H4.8C3.92 20 3.2 19.28 3.2 18.4Z"
      />
    </svg>
  )
}

/** Solid rounded speech bubble with 3 centered circular dots cut out. */
export function DockChatDotsIcon({ className = '', size = 19 }: DockIconProps) {
  const maskId = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle cx="8.3" cy="10.8" r="1.2" fill="black" />
          <circle cx="12" cy="10.8" r="1.2" fill="black" />
          <circle cx="15.7" cy="10.8" r="1.2" fill="black" />
        </mask>
      </defs>
      <path
        mask={`url(#${maskId})`}
        fill="currentColor"
        d="M7.5 4.2H16.5C18.99 4.2 21 6.21 21 8.7V12.9C21 15.39 18.99 17.4 16.5 17.4H10.7L7.3 19.95C6.64 20.44 5.7 19.97 5.7 19.15V17.15C4.09 16.56 3 15.01 3 13.2V8.7C3 6.21 5.01 4.2 7.5 4.2Z"
      />
    </svg>
  )
}
