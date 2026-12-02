import partnerCircleK from '../../assets/rewards/partner-circlek.png'
import partnerShell from '../../assets/rewards/partner-shell.png'
import partnerDivider from '../../assets/rewards/partner-divider.svg'
import iconChevronRight from '../../assets/rewards/icon-chevron-right.svg'
import { TIER_COLORS } from '../../data/rewards.js'

const PARTNER_LOGOS = { circleK: partnerCircleK, shell: partnerShell }

/** Tinted with the tier whose rate `discount` is; 312px wide in the Benefits carousel. */
export default function PartnerCard({ tier, name, description, logo, discount, layout, className = 'w-[312px]' }) {
  const colors = TIER_COLORS[tier]

  return (
    <button
      type="button"
      className={`relative h-[118px] shrink-0 rounded-[16px] text-start transition-colors duration-300 ${className}`}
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
