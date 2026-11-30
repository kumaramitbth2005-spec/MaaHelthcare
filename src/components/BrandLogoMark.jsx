import React, { useId } from 'react'

/**
 * HelthMediaCare C + ECG Heartbeat Pulse Logo Mark.
 * Uses an SVG mask for a truly transparent cutout across any background.
 */
export default function BrandLogoMark({ size = 36, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const gradId = `hmLogoGrad_${uid}`
  const maskId = `hmLogoMask_${uid}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="54" x2="58" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#67e8f9" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="64" height="64" fill="white" />
          <path
            d="M 6 35 Q 15 39 23 34"
            stroke="black"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
        </mask>
      </defs>

      {/* Rounded C-shaped arc with transparent cutout */}
      <path
        d="M 46.5 17.5 A 20.5 20.5 0 1 0 46.5 46.5"
        stroke={`url(#${gradId})`}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        mask={`url(#${maskId})`}
      />

      {/* ECG Heartbeat Pulse Line */}
      <path
        d="M 4 34.5 Q 15 39 23 33 L 26.5 27.5 L 30.5 43.5 L 35.5 18.5 L 40 41 L 43.5 31.5 L 47 33.5 L 59 33.5"
        stroke={`url(#${gradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}
