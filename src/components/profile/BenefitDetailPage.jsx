import carWithCalendar from '../../assets/rewards/benefit-car-calendar.png'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { TIER_COLORS } from '../../data/rewards.js'
import { getBenefitUnlock, ladderPosition, nextTier, tierName } from '../../data/tierFlow.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { MetBadge, ValueChange } from './ListRow.jsx'
import { PageNavigationBar } from './PageNavigation.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierDiamond from './TierDiamond.jsx'
import TierTrack from './TierTrack.jsx'

const LADDER_CENTERS = { bronze: 8, silver: 67, gold: 209, platinum: 268, diamond: 319 }

/** Button stack height (16 + 56 + 16 + 56 + 16 + 18 home-indicator inset), kept clear below the content. */
const BUTTON_STACK_HEIGHT = 178

function RequirementEnd({ row }) {
  if (row.met) return <MetBadge value={row.current} />
  return <ValueChange current={row.current} target={row.target} />
}

export default function BenefitDetailPage({ benefitId, onBack, onOpenRewards }) {
  const { tier: driverTier } = useDriverTier()
  const detail = getBenefitUnlock(benefitId, driverTier)
  const { illustration } = detail
  const colors = TIER_COLORS[detail.tier]
  const target = nextTier(driverTier) ?? driverTier
  const ladder = Object.entries(LADDER_CENTERS).map(([tier, center]) => ({
    tier,
    center,
    size: tier === target ? 20 : 16,
  }))

  return (
    <div className="relative flex h-full flex-col bg-layer-floor-1">
      <PageNavigationBar onBack={onBack} />
      <div className="scroll-content min-h-0 flex-1" style={{ paddingBottom: BUTTON_STACK_HEIGHT }}>
        <div
          className="relative overflow-hidden"
          style={{ width: illustration.width, height: illustration.height }}
          aria-hidden="true"
        >
          <img alt="" src={carWithCalendar} className="absolute max-w-none" style={illustration.crop} />
        </div>

        <div className="mt-6">
          <h1 className="px-6 pb-2 bolt-font-heading-l-accent text-primary">{detail.title}</h1>
          <p className="px-6 pb-4 bolt-font-body-m-compact-regular text-primary">{detail.description}</p>

          <CardDivider />

          <SectionHeader
            title={
              <>
                {detail.reached ? 'Included with' : 'Unlock benefit with'}
                <TierDiamond
                  size={25}
                  className="ms-1.5 me-0.5 inline-block align-[-6px]"
                  style={{ color: colors.solid }}
                />
                <span style={{ color: colors.text }}>{tierName(detail.tier)}</span>
              </>
            }
            subtitle={detail.requirementsSubtitle}
            spacingClassName="pt-6 pb-2"
          />
          <ListRow title={detail.points.label} end={<RequirementEnd row={detail.points} />} />
          <div className="px-6">
            <div className="flex h-5 items-center">
              <TierTrack
                coins={ladder}
                fill={ladderPosition(detail.driverPoints, LADDER_CENTERS)}
                trackClassName="bg-active-neutral-secondary"
                fillColor="var(--color-content-secondary)"
              />
            </div>
            <div className="mt-2 border-b border-separator" aria-hidden="true" />
          </div>
          <ListRow title={detail.acceptance.label} end={<RequirementEnd row={detail.acceptance} />} />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-layer-floor-2 shadow-[0px_4px_12px_0px_rgba(0,0,0,0.2)]">
        <div className="flex flex-col gap-4 px-6 pt-4 pb-[34px]">
          <button
            type="button"
            className="flex min-h-14 w-full items-center justify-center rounded-full bg-action-primary px-5 py-1 bolt-font-body-l-compact-accent text-static-key-light"
            onClick={onOpenRewards}
          >
            Open Bolt Rewards
          </button>
          <button
            type="button"
            className="flex min-h-14 w-full items-center justify-center rounded-full px-5 py-1 bolt-font-body-l-compact-accent text-action-primary"
          >
            Learn more
          </button>
        </div>
      </div>
    </div>
  )
}
