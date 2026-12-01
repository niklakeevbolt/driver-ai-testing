import iconArrowBack from '../../assets/rewards/icon-arrow-back.svg'
import iconCross from '../../assets/profile/icon-cross.svg'

const ICONS = {
  back: { src: iconArrowBack, label: 'Back', className: 'rtl:-scale-x-100' },
  close: { src: iconCross, label: 'Close', className: '' },
}

/** Status-bar inset plus the 56px back row; stays pinned while the page scrolls. `transparent` lets a header gradient show through. */
export function PageNavigationBar({ onBack, icon = 'back', transparent = false }) {
  const { src, label, className } = ICONS[icon]
  return (
    <div className={`relative w-full shrink-0 pt-11 ${transparent ? '' : 'bg-layer-floor-1'}`}>
      <div className="flex h-14 items-center px-3 pt-2">
        <button type="button" className="flex size-12 items-center justify-center" aria-label={label} onClick={onBack}>
          <img alt="" src={src} className={`size-6 ${className}`} />
        </button>
      </div>
    </div>
  )
}

export function PageTitle({ title, subtitle }) {
  return (
    <div className="w-full px-6 pb-3">
      <h1 className="bolt-font-heading-m-accent text-primary">{title}</h1>
      {subtitle ? <p className="pt-2 bolt-font-body-m-compact-regular text-secondary">{subtitle}</p> : null}
    </div>
  )
}
