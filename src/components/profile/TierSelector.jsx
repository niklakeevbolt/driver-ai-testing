import { useState } from 'react'
import { TIER_COLORS } from '../../data/rewards.js'
import { TIER_LADDER_ORDER, isTierReached, tierRank } from '../../data/tierFlow.js'
import TierCoin from './TierCoin.jsx'

const SELECTED_COIN = 47
const UNSELECTED_COIN = 34

/** The tier a Requirements / Benefits page is showing, plus which way the last switch moved (-1, 0, 1). */
export function useTierView(initialTier) {
  const [view, setView] = useState({ tier: initialTier, dir: 0 })
  const select = (tier) =>
    setView((current) =>
      tier === current.tier ? current : { tier, dir: Math.sign(tierRank(tier) - tierRank(current.tier)) },
    )
  return { ...view, select }
}

/** Key it by tier: content slides in from the side of the newly picked tier. No motion on first render. */
export function TierSwitch({ dir, delayed = false, children }) {
  if (!dir) return <div>{children}</div>
  return (
    <div
      className={`tier-switch-in ${delayed ? 'tier-switch-in-delayed' : ''}`}
      style={{ '--tier-shift': `${dir * 24}px` }}
    >
      {children}
    </div>
  )
}

export default function TierSelector({ selected, driverTier, onSelect }) {
  return (
    <ul className="flex w-full gap-1 px-4 pt-2 pb-4" aria-label="Tiers">
      {TIER_LADDER_ORDER.map(({ tier, name }) => {
        const isSelected = tier === selected
        const isCurrent = tier === driverTier

        return (
          <li key={tier} className="flex min-w-0 flex-1">
            <button
              type="button"
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
              aria-pressed={isSelected}
              aria-label={isCurrent ? `${name}, your current level` : name}
              onClick={() => onSelect?.(tier)}
            >
              <span className="flex size-12 items-center justify-center">
                <TierCoin
                  tier={tier}
                  size={SELECTED_COIN}
                  className="transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
                  style={{ transform: isSelected ? 'none' : `scale(${UNSELECTED_COIN / SELECTED_COIN})` }}
                />
              </span>
              {isSelected ? (
                <span className="tier-badge-in flex min-h-5 items-center rounded-full bg-neutral-primary px-1 py-0.5">
                  <span className="px-0.5 bolt-font-body-xs-compact-accent text-static-key-light">{name}</span>
                </span>
              ) : (
                <span
                  className={`bolt-font-body-s-regular ${
                    isTierReached(tier, driverTier) ? 'text-primary' : 'text-secondary'
                  }`}
                >
                  {name}
                </span>
              )}
              <span
                className={`-mt-1 flex h-4 items-center gap-1 bolt-font-body-xs-compact-accent ${
                  isCurrent ? '' : 'invisible'
                }`}
                style={{ color: TIER_COLORS[tier].text }}
                aria-hidden="true"
              >
                <span className="size-1.5 rounded-full" style={{ backgroundColor: TIER_COLORS[tier].solid }} />
                Current
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
