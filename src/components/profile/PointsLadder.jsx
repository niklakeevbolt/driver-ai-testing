import { ladderPosition } from '../../data/tierFlow.js'
import TierTrack from './TierTrack.jsx'

const LADDER_CENTERS = { bronze: 10, silver: 67, gold: 209, platinum: 268, diamond: 315 }
const LADDER = Object.entries(LADDER_CENTERS).map(([tier, center]) => ({ tier, center, size: 24 }))

/** The driver's Bolt Points on the five-tier coin ladder (Requirements, profile and benefit pages). */
export default function PointsLadder({ points, className = '' }) {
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
