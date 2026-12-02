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

/** Template for every benefit page: the benefit's illustration and copy, then what it takes to get it. */
export default function BenefitDetailPage({ benefitId, tier, onBack, onOpenRewards }) {
  const { tier: driverTier } = useDriverTier()
  const detail = getBenefitDetail(benefitId, tier ?? driverTier, driverTier)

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
            subtitle={detail.requirementsSubtitle}
            spacingClassName="pt-6 pb-2"
          />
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
