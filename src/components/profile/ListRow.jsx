import iconCheck from '../../assets/rewards/icon-check.svg'
import { TIER_COLORS } from '../../data/rewards.js'

function RowIcon({ icon: Icon }) {
  if (typeof Icon === 'string') return <img alt="" src={Icon} className="me-3 size-6 shrink-0" />
  return <Icon size="lg" aria-hidden="true" className="me-3 shrink-0 text-secondary" />
}

/** Clay List Item: 12px vertical padding around a 32px-min content row, inset separator. `icon` is a URL or icon component. */
export default function ListRow({ icon, title, subtitle, end, separator = false, onClick }) {
  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className="relative block w-full px-6 py-3 text-start"
    >
      <div className="flex min-h-8 items-center">
        {icon ? <RowIcon icon={icon} /> : null}
        <div className="min-w-0 flex-1">
          <p
            className={`py-0.5 text-primary ${
              subtitle ? 'bolt-font-body-m-compact-accent' : 'bolt-font-body-m-compact-regular'
            }`}
          >
            {title}
          </p>
          {subtitle ? <p className="bolt-font-body-s-regular text-secondary">{subtitle}</p> : null}
        </div>
        {end ? <div className="flex shrink-0 items-center ps-3">{end}</div> : null}
      </div>
      {separator ? (
        <span className="absolute inset-x-6 bottom-0 border-b border-separator" aria-hidden="true" />
      ) : null}
    </Tag>
  )
}

export function ValueChange({ current, target, emphasizeCurrent = false }) {
  return (
    <span className="whitespace-nowrap py-0.5 text-primary">
      <span className={emphasizeCurrent ? 'bolt-font-body-m-compact-accent' : 'bolt-font-body-m-compact-regular'}>
        {current}
      </span>
      <span className="bolt-font-body-m-compact-regular"> → {target}</span>
    </span>
  )
}

export function MetBadge({ value }) {
  return (
    <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-neutral-secondary px-1.5 py-1">
      <img alt="" src={iconCheck} className="size-5 shrink-0" />
      <span className="px-0.5 bolt-font-body-s-compact-accent text-primary">{value}</span>
    </span>
  )
}

/** Tinted with the tier where the benefit unlocks. */
export function LockedBadge({ tier = 'gold' }) {
  const { bg, text } = TIER_COLORS[tier]
  return (
    <span
      className="inline-flex min-h-5 items-center gap-0.5 rounded-[4px] px-1 py-0.5"
      style={{ backgroundColor: bg, color: text }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true" className="shrink-0">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7 0.583333C5.067 0.583333 3.5 2.15034 3.5 4.08333V5.25H2.91667C2.27233 5.25 1.75 5.77233 1.75 6.41667V11.6667C1.75 12.311 2.27233 12.8333 2.91667 12.8333H11.0833C11.7277 12.8333 12.25 12.311 12.25 11.6667V6.41667C12.25 5.77233 11.7277 5.25 11.0833 5.25H10.5V4.08333C10.5 2.15034 8.933 0.583333 7 0.583333ZM9.33333 5.25V4.08333C9.33333 2.79467 8.28866 1.75 7 1.75C5.71134 1.75 4.66667 2.79467 4.66667 4.08333V5.25H9.33333Z"
        />
      </svg>
      <span className="px-0.5 bolt-font-body-xs-compact-accent">Locked</span>
    </span>
  )
}
