import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { getTierRequirements, nextTier } from '../../data/tierFlow.js'
import CardDivider from './CardDivider.jsx'
import ListRow from './ListRow.jsx'
import { PageNavigationBar, PageTitle } from './PageNavigation.jsx'
import RequirementRow from './RequirementRow.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierSelector, { TierSwitch, useTierView } from './TierSelector.jsx'
import PointsLadder from './PointsLadder.jsx'

/** Opens on the tier the driver is working toward: the next one, or their own while inactive or on Diamond. */
export default function TierRequirementsPage({ initialTier, onBack }) {
  const { tier: driverTier, status, stats, rewardsStatus } = useDriverTier()
  const workingToward = rewardsStatus?.id === 'inactive' ? driverTier : (nextTier(driverTier) ?? driverTier)
  const { tier, dir, select } = useTierView(initialTier ?? workingToward)
  const { title, subtitle, progress, earning } = getTierRequirements(tier, driverTier, status)
  const rows = [...progress.rows].sort((a, b) => Number(a.met !== false) - Number(b.met !== false))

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
          {rows.map((row, index) => (
            <RequirementRow key={row.id} row={row} focusTag separator={index < rows.length - 1}>
              {row.id === 'points' ? <PointsLadder points={stats.points} className="pt-1" /> : null}
            </RequirementRow>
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
