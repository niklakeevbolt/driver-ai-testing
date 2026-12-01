import dividerCard from '../../assets/profile/divider-card.svg'

/** Grey gap whose artwork bleeds 16px into the neighbouring sections to draw their rounded card corners. */
export default function CardDivider() {
  return (
    <div className="relative h-2 w-full shrink-0" aria-hidden="true">
      <img alt="" src={dividerCard} className="absolute inset-x-0 -top-4 block h-10 w-full max-w-none" />
    </div>
  )
}
