import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { INACTIVE_HEADER_COLOR, TIER_COLORS } from '../../data/rewards.js'
import { tierName } from '../../data/tierFlow.js'
import FrameSequence from './FrameSequence.jsx'
import HeaderGradient from './HeaderGradient.jsx'
import { PageNavigationBar } from './PageNavigation.jsx'
import RewardsPanel from './RewardsPanel.jsx'
import { RewardsStatusChip } from './RewardsStatus.jsx'
import TierCoin from './TierCoin.jsx'

const sortedUrls = (modules) =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url)

/**
 * Spinning coins as 24fps PNG sequences, already cropped to the 87px slot that clips Figma's
 * 124px "coin_transparent" frame. Tiers without one fall back to the static coin.
 */
const COIN_SEQUENCES = {
  gold: sortedUrls(import.meta.glob('../../assets/rewards/coin-gold-frames/*.png', { eager: true, import: 'default' })),
}

function HeroCoin({ tier, inactive }) {
  const frames = COIN_SEQUENCES[tier]
  return (
    <div
      className={`flex size-[87px] items-center justify-center transition-[filter,opacity] duration-300 ${frames ? '' : 'pt-[3px]'} ${
        inactive ? 'opacity-60 grayscale' : ''
      }`}
      aria-hidden="true"
    >
      {frames ? <FrameSequence key={tier} frames={frames} size={87} /> : <TierCoin tier={tier} size={84} />}
    </div>
  )
}

/** Variant 2 (Figma 112:14567): the Rewards tab content on its own page, under a large tier coin and title. */
export default function RewardsPage({ onClose, ...panelProps }) {
  const { tier, rewardsStatus } = useDriverTier()
  const colors = TIER_COLORS[tier]

  return (
    <div className="flex h-full flex-col bg-layer-floor-1">
      <div className="scroll-content relative min-h-0 flex-1 overflow-x-hidden">
        <HeaderGradient color={rewardsStatus?.id === 'inactive' ? INACTIVE_HEADER_COLOR : colors.bg} />
        <PageNavigationBar icon="close" onBack={onClose} transparent />
        <div className="relative flex flex-col items-center gap-[7px] pb-4">
          <HeroCoin tier={tier} inactive={rewardsStatus?.id === 'inactive'} />
          <h1 className="text-center bolt-font-heading-l-accent" style={{ color: colors.text }}>
            {tierName(tier)} Rewards
          </h1>
          {rewardsStatus ? <RewardsStatusChip rewardsStatus={rewardsStatus} /> : null}
        </div>
        <div className="relative">
          <RewardsPanel variant="page" {...panelProps} />
        </div>
      </div>
    </div>
  )
}
