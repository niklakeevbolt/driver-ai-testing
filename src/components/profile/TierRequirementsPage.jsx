import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { getTierRequirements, ladderPosition, nextTier } from '../../data/tierFlow.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { MetBadge, ValueChange } from './ListRow.jsx'
import { PageNavigationBar, PageTitle } from './PageNavigation.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierSelector, { TierSwitch, useTierView } from './TierSelector.jsx'
import TierTrack from './TierTrack.jsx'

const LADDER_CENTERS = { bronze: 10, silver: 67, gold: 209, platinum: 268, diamond: 315 }
const LADDER = Object.entries(LADDER_CENTERS).map(([tier, center]) => ({ tier, center, size: 24 }))

function RequirementEnd({ row }) {
  if (row.note) return <span className="py-0.5 bolt-font-body-m-compact-regular text-secondary">{row.note}</span>
  if (row.met) return <MetBadge value={row.current} />
  return <ValueChange current={row.current} target={row.target} emphasizeCurrent />
}

/** Opens on the tier the driver is working toward (Diamond drivers see their own). */
export default function TierRequirementsPage({ initialTier, onBack }) {
  const { tier: driverTier, stats } = useDriverTier()
  const { tier, dir, select } = useTierView(initialTier ?? nextTier(driverTier) ?? driverTier)
  const { title, subtitle, progress, earning } = getTierRequirements(tier, driverTier)
  const [pointsRow, ...otherRows] = progress.rows

  return (
    <div className="flex h-full flex-col bg-layer-floor-1">
      <PageNavigationBar onBack={onBack} />
      <div className="scroll-content min-h-0 flex-1 overflow-x-hidden pb-8">
        <TierSwitch key={`title-${tier}`} dir={dir}>
          <PageTitle title={title} subtitle={subtitle} />
        </TierSwitch>
        <TierSelector selected={tier} driverTier={driverTier} onSelect={select} />

        <TierSwitch key={`content-${tier}`} dir={dir} delayed>
          <SectionHeader title={progress.title} subtitle={progress.subtitle} spacingClassName="pt-6 pb-2" />
          <ListRow title={pointsRow.label} end={<RequirementEnd row={pointsRow} />} />
          <div className="flex h-9 items-center px-6 pb-4">
            <TierTrack
              coins={LADDER}
              fill={ladderPosition(stats.points, LADDER_CENTERS)}
              height={4}
              trackClassName="bg-neutral-secondary-hard"
              fillColor="var(--color-static-content-tertiary-dark)"
              coinShadow="tight"
            />
          </div>
          {otherRows.map((row, index) => (
            <ListRow
              key={row.id}
              title={row.label}
              end={<RequirementEnd row={row} />}
              separator={index < otherRows.length - 1}
            />
          ))}
        </TierSwitch>

        <CardDivider />

        <SectionHeader title={earning.title} subtitle={earning.subtitle} spacingClassName="pt-6 pb-2" />
        {earning.items.map((item) => (
          <ListRow
            key={item.id}
            title={item.label}
            end={<span className="py-0.5 bolt-font-body-m-compact-regular text-primary">{item.value}</span>}
            separator
          />
        ))}
      </div>
    </div>
  )
}
