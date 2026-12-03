import TierDiamond from './TierDiamond.jsx'

/** Clay ic_alert_filled / ic_lock_filled, drawn in `currentColor`. */
export function StatusIcon({ status, size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {status === 'inactive' ? (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2a5 5 0 0 0-5 5v2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm3 7V7a3 3 0 1 0-6 0v2h6Z"
        />
      ) : (
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M10.27 3.5a2 2 0 0 1 3.46 0l8.06 14A2 2 0 0 1 20.06 20.5H3.94a2 2 0 0 1-1.73-3l8.06-14ZM12 8a1 1 0 0 0-1 1v4.5a1 1 0 1 0 2 0V9a1 1 0 0 0-1-1Zm0 10a1.25 1.25 0 1 0 0-2.5A1.25 1.25 0 0 0 12 18Z"
        />
      )}
    </svg>
  )
}

/** Clay Badge, warning secondary: the tier's limit for the slipped metric. */
export function LimitBadge({ children }) {
  return (
    <span className="inline-flex min-h-6 items-center gap-1 self-start rounded-[4px] bg-warning-secondary px-1.5 py-1 text-warning-primary">
      <TierDiamond size={16} />
      <span className="bolt-font-body-xs-compact-accent">{children}</span>
    </span>
  )
}

/** Clay Badge, danger secondary: marks the metric that keeps inactive rewards locked. */
export function ImproveToUnlockBadge() {
  return (
    <span className="inline-flex min-h-6 items-center gap-1 self-start rounded-[4px] bg-danger-secondary px-1.5 py-1 text-danger-primary">
      <StatusIcon status="inactive" size={14} />
      <span className="bolt-font-body-xs-compact-accent">Improve to unlock</span>
    </span>
  )
}

/** Clay Inline Notification (warning) on the profile, Figma 157:20085. */
export function RewardsNotice({ rewardsStatus, onOpenRewards }) {
  const { id, notice } = rewardsStatus
  return (
    <div className="flex min-h-12 w-full items-start gap-4 rounded-[12px] bg-warning-secondary px-4 py-3" role="status">
      <StatusIcon status={id} className="text-warning-primary" />
      <div className="min-w-0 flex-1 text-primary">
        <p className="py-0.5 bolt-font-body-s-accent">{notice.title}</p>
        <p className="py-0.5 bolt-font-body-s-regular">{notice.message}</p>
        <button type="button" className="py-0.5 bolt-font-body-s-accent" onClick={onOpenRewards}>
          Open Rewards
        </button>
      </div>
    </div>
  )
}

/** Top of the Rewards tab / page while rewards are in a grace period or inactive. */
export function RewardsStatusCard({ rewardsStatus, onOpenMetric }) {
  const { id, card, metric } = rewardsStatus
  const inactive = id === 'inactive'
  return (
    <div className={`rounded-[16px] p-4 ${inactive ? 'bg-danger-secondary' : 'bg-warning-secondary'}`} role="status">
      <div className="flex items-start gap-3">
        <StatusIcon status={id} className={inactive ? 'text-danger-primary' : 'text-warning-primary'} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="py-0.5 bolt-font-body-m-compact-accent text-primary">{card.title}</p>
            {card.chip ? (
              <span className="shrink-0 rounded-full bg-layer-floor-1 px-2 py-1 bolt-font-body-xs-compact-accent text-warning-primary">
                {card.chip}
              </span>
            ) : null}
          </div>
          <p className="pt-1 bolt-font-body-s-regular text-primary">{card.message}</p>
        </div>
      </div>
      {inactive ? null : (
        <button
          type="button"
          onClick={onOpenMetric}
          className="mt-3 flex w-full flex-col items-start gap-1 rounded-[12px] bg-layer-floor-1 px-4 py-3 text-start"
        >
          <span className="bolt-font-body-s-regular text-primary">{metric.label}</span>
          <span className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="bolt-font-heading-m-accent text-primary">{metric.current}</span>
            <span className="bolt-font-body-m-compact-regular text-secondary">→ {metric.limit}</span>
          </span>
          <LimitBadge>{metric.badge}</LimitBadge>
        </button>
      )}
    </div>
  )
}

/** Under the Rewards page title. */
export function RewardsStatusChip({ rewardsStatus }) {
  const { id } = rewardsStatus
  const isGrace = id === 'grace'
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1 rounded-full px-2.5 py-1 ${
        isGrace ? 'bg-warning-secondary text-warning-primary' : 'bg-neutral-secondary text-secondary'
      }`}
    >
      <StatusIcon status={id} size={16} />
      <span className="bolt-font-body-s-compact-accent">{isGrace ? 'Grace period' : 'Inactive'}</span>
    </span>
  )
}
