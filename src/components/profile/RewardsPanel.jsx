import iconDiamond from '../../assets/rewards/icon-diamond.svg'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { TIER_COLORS } from '../../data/rewards.js'
import { getTierHighlights, getUnlockSummary, tierName } from '../../data/tierFlow.js'
import { BENEFIT_ICONS } from './benefitIcons.js'
import { BENEFIT_ILLUSTRATIONS } from './benefitIllustrations.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { LockedBadge, MetBadge } from './ListRow.jsx'
import PointsLadder from './PointsLadder.jsx'
import { RewardsStatusCard, StatusIcon } from './RewardsStatus.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierCoin from './TierCoin.jsx'
import TierDiamond from './TierDiamond.jsx'

/** Sits the 20px coin on the 25px Heading XS line the way the Figma title does. */
const TITLE_COIN_CLASS = 'mx-1 inline-block align-[-1px]'

function TierLabel({ tier }) {
  return <span style={{ color: TIER_COLORS[tier].text }}>{tierName(tier)}</span>
}

/**
 * Tier-tinted card: a glow of the tier colour behind the illustration and a light sheen on top.
 * `inactive` greys it out under a lock while the tier's rewards are paused.
 */
function HighlightCard({ tier, value, title, message, image, inactive = false, onClick }) {
  const colors = TIER_COLORS[tier]

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative h-[148px] w-[264px] shrink-0 overflow-hidden rounded-[20px] text-left shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-[transform,filter,opacity] duration-300 active:scale-[0.98] ${
        inactive ? 'opacity-60 grayscale' : ''
      }`}
      style={{
        backgroundColor: colors.bg,
        backgroundImage: [
          `radial-gradient(75% 85% at 85% 20%, ${colors.solid}59 0%, ${colors.solid}00 70%)`,
          'linear-gradient(200deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.65) 100%)',
        ].join(', '),
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]"
        aria-hidden="true"
      />
      {inactive ? (
        <StatusIcon status="inactive" size={16} className="absolute right-4 bottom-4 text-secondary" />
      ) : (
        <span className="absolute right-4 bottom-4" style={{ color: colors.solid }} aria-hidden="true">
          <TierDiamond size={14} />
          <TierDiamond size={8} className="absolute -top-2 -left-2.5 opacity-60" />
        </span>
      )}
      <img
        alt=""
        src={BENEFIT_ILLUSTRATIONS[image]}
        draggable={false}
        className="pointer-events-none absolute top-0 -right-2 h-[89px] w-[120px] max-w-none"
      />
      <div className="relative flex h-full flex-col p-4 pe-10">
        <span className="whitespace-nowrap bolt-font-heading-m-accent" style={{ color: colors.text }}>
          {value}
        </span>
        <span className="mt-auto bolt-font-body-s-accent text-primary">{title}</span>
        <span className="bolt-font-body-s-regular text-secondary">{message}</span>
      </div>
    </button>
  )
}

function PointsProgress({ points, goal }) {
  return (
    <div className="px-6 pt-4 pb-0.5">
      <div className="flex items-center justify-between gap-2">
        <span className="bolt-font-body-m-regular text-primary">Bolt Points</span>
        <span className="flex whitespace-pre">
          <span className="bolt-font-body-m-accent text-primary">{points}</span>
          <span className="bolt-font-body-m-regular text-secondary"> / {goal}</span>
        </span>
      </div>
      <PointsLadder points={points} className="mt-0.5" />
    </div>
  )
}

/**
 * `onOpenRequirements(tier)` / `onOpenBenefits(tier)` open the pushed pages on that tier,
 * `onOpenBenefit(benefitId, tier)` a benefit's page and `onOpenDiscounts(tier)` the partner discounts.
 * `variant`: `'tabs'` inside the profile's Rewards tab, `'page'` on the separate Rewards page.
 */
export default function RewardsPanel({
  onOpenRequirements,
  onOpenBenefits,
  onOpenBenefit,
  onOpenDiscounts,
  variant = 'tabs',
}) {
  const { tier: driverTier, status, rewardsStatus } = useDriverTier()
  const summary = getUnlockSummary(driverTier, status)
  const { target, focus, rewards } = summary

  return (
    <div className="flex w-full flex-col pb-[31px]">
      {rewardsStatus ? (
        <div className="px-6 pt-5">
          <RewardsStatusCard rewardsStatus={rewardsStatus} onOpenMetric={() => onOpenRequirements(driverTier)} />
        </div>
      ) : null}
      <SectionHeader
        title={
          <>
            {variant === 'page' ? 'Top' : 'Your'}
            <TierCoin tier={driverTier} className={TITLE_COIN_CLASS} />
            <TierLabel tier={driverTier} /> rewards
          </>
        }
        subtitle={rewardsStatus?.rewardsSubtitle}
        action="View all"
        onAction={() => onOpenBenefits(driverTier)}
      />
      <div className="flex gap-3 overflow-x-auto px-6 pt-3 pb-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {getTierHighlights(driverTier).map((reward) => (
          <HighlightCard
            key={reward.id}
            tier={driverTier}
            {...reward}
            inactive={rewardsStatus?.id === 'inactive'}
            onClick={() =>
              reward.opensDiscounts ? onOpenDiscounts(driverTier) : onOpenBenefit(reward.id, driverTier)
            }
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
        <PointsProgress points={summary.points} goal={summary.pointsTarget} />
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
            onClick={reward.hasDetail ? () => onOpenBenefit(reward.id, reward.unlocksAt) : undefined}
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
