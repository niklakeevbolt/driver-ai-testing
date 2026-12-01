import { Fragment } from 'react'
import partnerCircleK from '../../assets/rewards/partner-circlek.png'
import partnerShell from '../../assets/rewards/partner-shell.png'
import partnerDivider from '../../assets/rewards/partner-divider.svg'
import iconChevronRight from '../../assets/rewards/icon-chevron-right.svg'
import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { TIER_COLORS } from '../../data/rewards.js'
import { getTierBenefits } from '../../data/tierFlow.js'
import { BENEFIT_ICONS } from './benefitIcons.js'
import CardDivider from './CardDivider.jsx'
import ListRow, { LockedBadge } from './ListRow.jsx'
import { PageNavigationBar, PageTitle } from './PageNavigation.jsx'
import SectionHeader from './SectionHeader.jsx'
import TierSelector, { TierSwitch, useTierView } from './TierSelector.jsx'

const PARTNER_LOGOS = { circleK: partnerCircleK, shell: partnerShell }

function PartnerCard({ tier, name, description, logo, discount, layout }) {
  const colors = TIER_COLORS[tier]

  return (
    <button
      type="button"
      className="relative h-[118px] w-[312px] shrink-0 rounded-[16px] text-start transition-colors duration-300"
      style={{ backgroundColor: colors.bg }}
    >
      <div className="absolute inset-x-6 flex items-center gap-4" style={{ top: layout.contentTop }}>
        <img alt="" src={PARTNER_LOGOS[logo]} className="size-16 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="bolt-font-body-m-regular text-primary">{name}</span>
          <span className="whitespace-pre-line bolt-font-body-s-regular text-secondary">{description}</span>
        </div>
        <img alt="" src={iconChevronRight} className="size-6 shrink-0 rtl:-scale-x-100" />
      </div>
      <span
        className="absolute flex h-5 items-center rounded-[4px] ps-2 bolt-font-body-s-compact-accent"
        style={{ ...layout.badge, backgroundColor: colors.solid, color: colors.onSolid }}
      >
        {discount}
      </span>
      <img alt="" src={partnerDivider} className="absolute inset-x-6 bottom-0 h-px w-auto max-w-none" />
    </button>
  )
}

export default function TierBenefitsPage({ initialTier, onBack, onOpenBenefit }) {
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
                  onClick={item.detail ? () => onOpenBenefit(item.detail) : undefined}
                />
              ))}
            </Fragment>
          ))}
        </TierSwitch>
      </div>
    </div>
  )
}
