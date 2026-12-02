import { Fragment } from 'react'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { getTierBenefits } from '../../data/tierFlow.js'
import { BENEFIT_ICONS } from './benefitIcons.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { LockedBadge } from './ListRow.jsx'
import { PageNavigationBar, PageTitle } from './PageNavigation.jsx'
import PartnerCard from './PartnerCard.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierSelector, { TierSwitch, useTierView } from './TierSelector.jsx'

/** `onOpenBenefit(benefitId, tier)` / `onOpenDiscounts(tier)` push the detail pages. */
export default function TierBenefitsPage({ initialTier, onBack, onOpenBenefit, onOpenDiscounts }) {
  const { tier: driverTier } = useDriverTier()
  const { tier, dir, select } = useTierView(initialTier ?? driverTier)
  const { title, subtitle, discounts, sections } = getTierBenefits(tier, driverTier)

  return (
    <div className="flex h-full flex-col bg-layer-floor-1">
      <PageNavigationBar onBack={onBack} />
      <div className="scroll-content min-h-0 flex-1 overflow-x-hidden pb-8">
        <TierSwitch key={`title-${tier}`} dir={dir}>
          <PageTitle title={title} subtitle={subtitle} />
        </TierSwitch>
        <TierSelector selected={tier} driverTier={driverTier} onSelect={select} />

        <TierSwitch key={`content-${tier}`} dir={dir} delayed>
          {discounts ? (
            <>
              <CardDivider />
              <SectionHeader
                size="s"
                title={discounts.title}
                subtitle={discounts.subtitle}
                action="View all"
                onAction={() => onOpenDiscounts(tier)}
                spacingClassName="pt-6 pb-2"
              />
              <div className="flex gap-2 overflow-x-auto px-6 pt-3 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {discounts.partners.map((partner) => (
                  <PartnerCard key={partner.id} tier={tier} {...partner} />
                ))}
              </div>
            </>
          ) : null}

          {sections.map((section) => (
            <Fragment key={section.id}>
              <CardDivider />
              <SectionHeader size="s" title={section.title} subtitle={section.subtitle} spacingClassName="pt-6 pb-2" />
              {section.items.map((item, index) => (
                <ListRow
                  key={item.id}
                  icon={BENEFIT_ICONS[item.id]}
                  title={item.title}
                  subtitle={item.subtitle}
                  end={item.locked ? <LockedBadge tier={item.unlocksAt} /> : null}
                  separator={index < section.items.length - 1}
                  onClick={item.hasDetail ? () => onOpenBenefit(item.id, item.unlocksAt) : undefined}
                />
              ))}
            </Fragment>
          ))}
        </TierSwitch>
      </div>
    </div>
  )
}
