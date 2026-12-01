import { ladderPosition } from '../../data/tierFlow.js'
import TierCoin from './TierCoin.jsx'

/** Coin centres and fill widths are Figma px on a 327px track; they scale with the real width. */
const FIGMA_TRACK_WIDTH = 327

const pct = (px) => `${(px / FIGMA_TRACK_WIDTH) * 100}%`

const LADDER_CENTERS = { bronze: 10, silver: 67, gold: 209, platinum: 268, diamond: 315 }
const LADDER = Object.entries(LADDER_CENTERS).map(([tier, center]) => ({ tier, center, size: 24 }))

/** The Requirements page's points ladder, shared by the profile. */
export function PointsLadder({ points, className = '' }) {
  return (
    <div className={`flex h-9 items-center ${className}`}>
      <TierTrack
        coins={LADDER}
        fill={ladderPosition(points, LADDER_CENTERS)}
        height={4}
        trackClassName="bg-neutral-secondary-hard"
        fillColor="var(--color-static-content-tertiary-dark)"
        coinShadow="tight"
      />
    </div>
  )
}

export default function TierTrack({
  coins,
  fill,
  height = 8,
  trackClassName,
  fillClassName = '',
  fillColor,
  coinShadow = false,
  className = '',
}) {
  return (
    <div className={`relative w-full ${className}`} style={{ height }}>
      <div className={`absolute inset-0 rounded-[10px] ${trackClassName}`} />
      <div
        className={`absolute inset-y-0 left-0 rounded-[10px] transition-[width,background-color] duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${fillClassName}`}
        style={{ width: pct(fill), backgroundColor: fillColor }}
      />
      {coins.map(({ tier, center, size }) => (
        <TierCoin
          key={tier}
          tier={tier}
          size={size}
          shadow={coinShadow}
          className="absolute transition-[width,height,left,top] duration-300 motion-reduce:transition-none"
          style={{ left: pct(center - size / 2), top: (height - size) / 2 }}
        />
      ))}
    </div>
  )
}
