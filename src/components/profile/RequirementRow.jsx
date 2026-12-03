import { MetBadge, ValueChange } from './ListRow.jsx'

export function FocusAreaTag() {
  return (
    <span className="inline-flex min-h-5 items-center rounded-[4px] bg-warning-secondary px-1.5 py-0.5 bolt-font-body-xs-compact-accent text-warning-primary">
      Focus area
    </span>
  )
}

function RequirementEnd({ row }) {
  if (row.met === undefined) {
    return <span className="py-0.5 bolt-font-body-m-compact-regular text-secondary">{row.note}</span>
  }
  if (row.met) return <MetBadge value={row.current} />
  return <ValueChange current={row.current} target={row.target} emphasizeCurrent />
}

/**
 * A tier requirement: met ones are greyed out; with `focusTag`, unmet ones carry a "Focus area" tag.
 * `tag` replaces that tag with a custom one under the label.
 * `end` overrides the value on the right; `children` render under the row (e.g. the points ladder).
 */
export default function RequirementRow({ row, end, tag, focusTag = false, separator = false, children }) {
  return (
    <div className="relative px-6 py-3">
      <div className={`transition-opacity duration-300 ${row.met ? 'opacity-50' : ''}`}>
        <div className="flex min-h-8 items-center">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <p className="py-0.5 bolt-font-body-m-compact-regular text-primary">{row.label}</p>
            {tag ?? (focusTag && row.met === false ? <FocusAreaTag /> : null)}
          </div>
          <div className="flex shrink-0 items-center ps-3">{end ?? <RequirementEnd row={row} />}</div>
        </div>
        {children}
      </div>
      {separator ? (
        <span className="absolute inset-x-6 bottom-0 border-b border-separator" aria-hidden="true" />
      ) : null}
    </div>
  )
}
