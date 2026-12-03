import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { TIER_COLORS } from '../../data/rewards.js'
import { getBenefitDetail, tierName } from '../../data/tierFlow.js'
import { BENEFIT_ILLUSTRATIONS } from './benefitIllustrations.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { MetBadge, ValueChange } from './ListRow.jsx'
import { PageNavigationBar } from './PageNavigation.jsx'
import PointsLadder from './PointsLadder.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierCoin from './TierCoin.jsx'

/** Button stack height (16 + 56 + 34 home-indicator inset), kept clear below the content. */
const BUTTON_STACK_HEIGHT = 106

function RequirementEnd({ row }) {
  if (row.note) return <span className="py-0.5 bolt-font-body-m-compact-regular text-secondary">{row.note}</span>
  if (row.met) return <MetBadge value={row.current} />
  return <ValueChange current={row.current} target={row.target} />
}

/** A plain stat row, or a meter filled in the tier colour with what's left underneath. */
function UsageRow({ row, color, separator }) {
  const end = <span className="py-0.5 bolt-font-body-m-compact-accent text-primary">{row.value ?? row.end}</span>
  if (row.ratio === undefined) return <ListRow title={row.label} end={end} separator={separator} />

  return (
    <div className="relative px-6 py-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <span className="py-0.5 bolt-font-body-m-compact-regular text-primary">{row.label}</span>
        {end}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-secondary-hard" aria-hidden="true">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${row.ratio * 100}%`, backgroundColor: color }}
        />
      </div>
      <p className="pt-2 bolt-font-body-s-regular text-secondary">{row.caption}</p>
      {separator ? <span className="absolute inset-x-6 bottom-0 border-b border-separator" aria-hidden="true" /> : null}
    </div>
  )
}

/** Template for every benefit page: the benefit's illustration and copy, then what it takes to get it. */
export default function BenefitDetailPage({ benefitId, tier, onBack, onOpenRewards }) {
  const { tier: driverTier, status } = useDriverTier()
  const detail = getBenefitDetail(benefitId, tier ?? driverTier, driverTier, status)

  return (
    <div className="relative flex h-full flex-col bg-layer-floor-1">
      <PageNavigationBar onBack={onBack} />
      <div className="scroll-content min-h-0 flex-1" style={{ paddingBottom: BUTTON_STACK_HEIGHT }}>
        <img
          alt=""
          src={BENEFIT_ILLUSTRATIONS[detail.image]}
          draggable={false}
          className="ms-4 h-[133px] w-[180px] max-w-none"
        />

        <div className="mt-4">
          <h1 className="px-6 pb-2 bolt-font-heading-l-accent text-primary">{detail.title}</h1>
          <p className="px-6 pb-4 bolt-font-body-m-compact-regular text-primary">{detail.description}</p>

          <CardDivider />

          <SectionHeader
            title={
              <>
                {detail.reached ? 'Included with' : 'Unlock benefit with'}
                <TierCoin tier={detail.tier} className="mx-1 inline-block align-[-1px]" />
                <span style={{ color: TIER_COLORS[detail.tier].text }}>{tierName(detail.tier)}</span>
              </>
            }
            subtitle={detail.reached ? 'Your use this month' : detail.requirementsSubtitle}
            spacingClassName="pt-6 pb-2"
          />
          {detail.reached ? (
            detail.usage.map((row, index) => (
              <UsageRow
                key={row.label}
                row={row}
                color={TIER_COLORS[detail.tier].solid}
                separator={index < detail.usage.length - 1}
              />
            ))
          ) : (
            <>
              <ListRow title={detail.points.label} end={<RequirementEnd row={detail.points} />} />
              <div className="px-6 pb-4">
                <PointsLadder points={detail.driverPoints} />
              </div>
              {detail.otherRows.map((row, index) => (
                <ListRow
                  key={row.id}
                  title={row.label}
                  end={<RequirementEnd row={row} />}
                  separator={index < detail.otherRows.length - 1}
                />
              ))}
            </>
          )}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-layer-floor-2 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.2)]">
        <div className="px-6 pt-4 pb-[34px]">
          <button
            type="button"
            className="flex min-h-14 w-full items-center justify-center rounded-full bg-action-primary px-5 py-1 bolt-font-body-l-compact-accent text-static-key-light"
            onClick={onOpenRewards}
          >
            Open Bolt Rewards
          </button>
        </div>
      </div>
    </div>
  )
}
