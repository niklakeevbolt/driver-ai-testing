import coinGoldVideo from '../../assets/rewards/coin-gold.webm'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { TIER_COLORS } from '../../data/rewards.js'
import { tierName } from '../../data/tierFlow.js'
import HeaderGradient from './HeaderGradient.jsx'
import { PageNavigationBar } from './PageNavigation.jsx'
import RewardsPanel from './RewardsPanel.jsx'
import TierCoin from './TierCoin.jsx'

/** Animated coins (transparent WebM); tiers without one fall back to the static coin. */
const COIN_VIDEOS = { gold: coinGoldVideo }

/** Figma "coin_transparent": a 124px frame cropped by the 87px icon slot. */
function HeroCoin({ tier }) {
  const video = COIN_VIDEOS[tier]
  return (
    <div className="flex size-[87px] items-center justify-center overflow-clip pt-[3px]" aria-hidden="true">
      {video ? (
        <video
          key={tier}
          src={video}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          className="pointer-events-none size-[124px] max-w-none shrink-0"
        />
      ) : (
        <TierCoin tier={tier} size={84} />
      )}
    </div>
  )
}

/** Variant 2 (Figma 112:14567): the Rewards tab content on its own page, under a large tier coin and title. */
export default function RewardsPage({ onClose, onOpenRequirements, onOpenBenefits }) {
  const { tier } = useDriverTier()
  const colors = TIER_COLORS[tier]

  return (
    <div className="flex h-full flex-col bg-layer-floor-1">
      <div className="scroll-content relative min-h-0 flex-1 overflow-x-hidden">
        <HeaderGradient color={colors.bg} />
        <PageNavigationBar icon="close" onBack={onClose} transparent />
        <div className="relative flex flex-col items-center gap-[7px] pb-4">
          <HeroCoin tier={tier} />
          <h1 className="text-center bolt-font-heading-l-accent" style={{ color: colors.text }}>
            {tierName(tier)} Rewards
          </h1>
        </div>
        <div className="relative">
          <RewardsPanel variant="page" onOpenRequirements={onOpenRequirements} onOpenBenefits={onOpenBenefits} />
        </div>
      </div>
    </div>
  )
}
