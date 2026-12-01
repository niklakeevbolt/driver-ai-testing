/** Bolt Rewards diamond glyph; takes `currentColor` so each tier can tint it. */
export default function TierDiamond({ size = 16, className = '', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      style={style}
    >
      <path d="M1 8C3.75705 6.13997 6.13687 3.76 7.99999 1C9.86314 3.76 12.2429 6.13997 15 8C12.2429 9.86003 9.86314 12.24 7.99999 15C6.13687 12.24 3.75705 9.86003 1 8Z" />
    </svg>
  )
}
