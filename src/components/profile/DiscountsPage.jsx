import { useDriverTier } from '../../context/DriverTierContext.jsx'
import { getDiscounts } from '../../data/tierFlow.js'
import { PageNavigationBar, PageTitle } from './PageNavigation.jsx'
import PartnerCard from './PartnerCard.jsx'

/** Every partner discount at `tier`'s rates. */
export default function DiscountsPage({ tier, onBack }) {
  const { tier: driverTier } = useDriverTier()
  const { title, pageSubtitle, partners } = getDiscounts(tier, driverTier)

  return (
    <div className="flex h-full flex-col bg-layer-floor-1">
      <PageNavigationBar onBack={onBack} />
      <div className="scroll-content min-h-0 flex-1 overflow-x-hidden pb-8">
        <PageTitle title={title} subtitle={pageSubtitle} />
        <div className="flex flex-col gap-3 px-6 pt-3">
          {partners.map((partner) => (
            <PartnerCard key={partner.id} tier={tier} {...partner} className="w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
