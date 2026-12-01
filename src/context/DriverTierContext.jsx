import { createContext, useContext, useMemo, useState } from 'react'
import { DEFAULT_DRIVER_TIER, getDriverStats } from '../data/tierFlow.js'

/** Bolt Rewards design variants: Figma 101:11185 (Rewards tab on the profile) and 116:15202 (separate Rewards page). */
export const REWARDS_VARIANTS = [
  { id: 'tabs', label: 'Variant 1: Rewards tab' },
  { id: 'page', label: 'Variant 2: Rewards page' },
]

const DriverTierContext = createContext(null)

/** The Bolt Rewards tier the prototype driver holds and the design variant shown; both set from the prototype settings. */
export function DriverTierProvider({ children }) {
  const [tier, setTier] = useState(DEFAULT_DRIVER_TIER)
  const [variant, setVariant] = useState(REWARDS_VARIANTS[0].id)
  const value = useMemo(
    () => ({ tier, setTier, stats: getDriverStats(tier), variant, setVariant }),
    [tier, variant],
  )
  return <DriverTierContext.Provider value={value}>{children}</DriverTierContext.Provider>
}

export function useDriverTier() {
  const context = useContext(DriverTierContext)
  if (!context) throw new Error('useDriverTier must be used inside DriverTierProvider')
  return context
}
