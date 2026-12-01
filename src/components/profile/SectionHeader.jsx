import { GhostButton } from '@ui'

const SIZES = {
  xs: { spacing: 'pt-5 pb-2', title: 'bolt-font-heading-xs-accent' },
  s: { spacing: 'pt-6 pb-4', title: 'bolt-font-heading-s-accent' },
}

export default function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
  actionClassName = 'text-secondary',
  size = 'xs',
  spacingClassName,
}) {
  const sizing = SIZES[size] ?? SIZES.xs

  return (
    <div className={`w-full px-6 ${spacingClassName ?? sizing.spacing}`}>
      <div className="flex w-full items-baseline gap-2">
        <h3 className={`min-w-0 flex-1 text-primary ${sizing.title}`}>{title}</h3>
        {action ? (
          <GhostButton onClick={onAction} className={`shrink-0 bolt-font-body-m-compact-accent ${actionClassName}`}>
            {action}
          </GhostButton>
        ) : null}
      </div>
      {subtitle ? <p className="pt-1 bolt-font-body-s-regular text-secondary">{subtitle}</p> : null}
    </div>
  )
}
