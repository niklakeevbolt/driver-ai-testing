import offerPercent from '../../assets/rewards/offer-percent.png'
import offerCalendarClock from '../../assets/rewards/offer-calendar-clock.png'
import iconDiamond from '../../assets/rewards/icon-diamond.svg'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { REWARD_OFFERS, TIER_COLORS } from '../../data/rewards.js'
import { getUnlockSummary, ladderPosition, tierName } from '../../data/tierFlow.js'
import { BENEFIT_ICONS } from './benefitIcons.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { LockedBadge, MetBadge } from './ListRow.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierCoin from './TierCoin.jsx'
import TierTrack from './TierTrack.jsx'

/** Figma crops: each illustration overflows the 82px card and is clipped by it. */
const OFFER_IMAGES = {
  percent: {
    src: offerPercent,
    frame: { width: 76, height: 100 },
    crop: { width: '138.46%', height: '105.88%', left: '-32.21%', top: '14.71%' },
  },
  calendar: {
    src: offerCalendarClock,
    frame: { width: 73, height: 104 },
    crop: { width: '166.01%', height: '86.73%', left: '-20.32%', top: '14.1%' },
    mirrored: true,
  },
}

const LADDER_CENTERS = { bronze: 9, silver: 67, gold: 209, platinum: 268, diamond: 317 }

/** Sits the 20px coin on the 25px Heading XS line the way the Figma title does. */
const TITLE_COIN_CLASS = 'mx-1 inline-block align-[-1px]'

function TierLabel({ tier }) {
  return <span style={{ color: TIER_COLORS[tier].text }}>{tierName(tier)}</span>
}

function OfferCard({ title, message, image, background }) {
  const { src, frame, crop, mirrored } = OFFER_IMAGES[image]

  return (
    <button
      type="button"
      className="flex h-[82px] w-[327px] shrink-0 items-center gap-3 overflow-clip rounded-[12px] py-3.5 pr-6 text-left transition-colors duration-300"
      style={{ backgroundColor: background }}
    >
      <div
        className={`relative shrink-0 overflow-hidden ${mirrored ? '-scale-x-100' : ''}`}
        style={frame}
        aria-hidden="true"
      >
        <img alt="" src={src} draggable={false} className="absolute max-w-none" style={crop} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col text-primary">
        <span className="bolt-font-body-s-accent">{title}</span>
        <span className="bolt-font-body-s-regular">{message}</span>
      </div>
    </button>
  )
}

/** Variant 1 draws an 8px track filled in the target tier colour; variant 2 a 4px grey one, centred on the same line. */
const TRACK_STYLES = {
  tabs: { height: 8, className: 'mt-4', wrapperClassName: 'pb-4', track: 'bg-active-neutral-secondary' },
  page: {
    height: 4,
    className: 'mt-[18px]',
    wrapperClassName: 'pb-[18px]',
    track: 'bg-neutral-secondary-hard',
    fill: 'var(--color-content-tertiary)',
  },
}

/** The tier being worked toward is the 24px "next tier" marker. */
function PointsProgress({ points, goal, target, variant }) {
  const trackStyle = TRACK_STYLES[variant]
  const coins = Object.entries(LADDER_CENTERS).map(([tier, center]) => ({
    tier,
    center,
    size: tier === target ? 24 : 20,
  }))

  return (
    <div className={`px-6 pt-4 ${trackStyle.wrapperClassName}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="bolt-font-body-m-regular text-primary">Bolt Points</span>
        <span className="flex whitespace-pre">
          <span className="bolt-font-body-m-accent text-primary">{points}</span>
          <span className="bolt-font-body-m-regular text-secondary"> / {goal}</span>
        </span>
      </div>
      <TierTrack
        className={trackStyle.className}
        coins={coins}
        fill={ladderPosition(points, LADDER_CENTERS)}
        height={trackStyle.height}
        trackClassName={trackStyle.track}
        fillColor={trackStyle.fill ?? TIER_COLORS[target].text}
        coinShadow
      />
    </div>
  )
}

/**
 * `onOpenRequirements(tier)` / `onOpenBenefits(tier)` open the pushed pages on that tier.
 * `variant`: `'tabs'` inside the profile's Rewards tab, `'page'` on the separate Rewards page.
 */
export default function RewardsPanel({ onOpenRequirements, onOpenBenefits, variant = 'tabs' }) {
  const { tier: driverTier } = useDriverTier()
  const summary = getUnlockSummary(driverTier)
  const { target, focus, rewards } = summary

  return (
    <div className="flex w-full flex-col pb-[31px]">
      <SectionHeader
        title={
          <>
            {variant === 'page' ? 'Top' : 'Your'}
            <TierCoin tier={driverTier} className={TITLE_COIN_CLASS} />
            <TierLabel tier={driverTier} /> rewards
          </>
        }
        action="View all"
        onAction={() => onOpenBenefits(driverTier)}
      />
      <div className="flex gap-3 overflow-x-auto px-6 pt-3 pb-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {REWARD_OFFERS.map((reward) => (
          <OfferCard
            key={reward.id}
            title={reward.title}
            message={reward.message}
            image={reward.image}
            background={TIER_COLORS[driverTier].bg}
          />
        ))}
      </div>

      <CardDivider />

      <section className="mt-2">
        <SectionHeader
          title={
            <>
              {summary.isTop ? 'Keep' : 'Unlock'}
              <TierCoin tier={target} className={TITLE_COIN_CLASS} />
              <TierLabel tier={target} />
            </>
          }
          subtitle={summary.subtitle}
          action="View all"
          onAction={() => onOpenRequirements(target)}
        />
        <div className="relative px-6 py-3">
          <div className="flex min-h-8 items-center">
            <span className="min-w-0 flex-1 py-0.5 bolt-font-body-m-compact-regular text-primary">{focus.label}</span>
            {focus.met ? (
              <span className="shrink-0 pl-3">
                <MetBadge value={focus.current} />
              </span>
            ) : (
              <span className="shrink-0 whitespace-nowrap py-0.5 pl-3 text-primary">
                <span className="bolt-font-body-m-compact-accent">{focus.current}</span>
                <span className="bolt-font-body-m-compact-regular"> → {focus.target}</span>
              </span>
            )}
          </div>
          <span className="absolute inset-x-6 bottom-0 border-b border-separator" aria-hidden="true" />
        </div>
        <PointsProgress points={summary.points} goal={summary.pointsTarget} target={target} variant={variant} />
      </section>

      <div className="mt-2">
        <CardDivider />
      </div>

      <section className="mt-2">
        <SectionHeader
          title={
            <>
              <TierCoin tier={target} className={`${TITLE_COIN_CLASS} ml-0`} />
              <TierLabel tier={target} /> rewards
            </>
          }
          subtitle={rewards.subtitle}
          action="View all"
          onAction={() => onOpenBenefits(target)}
        />
        {rewards.items.map((reward, index) => (
          <ListRow
            key={reward.id}
            icon={BENEFIT_ICONS[reward.id]}
            title={reward.title}
            end={reward.locked ? <LockedBadge tier={reward.unlocksAt} /> : null}
            separator={index < rewards.items.length - 1}
          />
        ))}
      </section>

      <button
        type="button"
        className="mx-auto mt-6 flex min-h-12 min-w-24 items-center justify-center gap-2 rounded-full bg-neutral-secondary px-5 py-2"
        onClick={() => onOpenBenefits(target)}
      >
        <span className="flex w-5 justify-end" aria-hidden="true">
          <img alt="" src={iconDiamond} className="size-6 max-w-none shrink-0" />
        </span>
        <span className="bolt-font-body-m-compact-accent text-primary">View all benefits</span>
      </button>
    </div>
  )
}
