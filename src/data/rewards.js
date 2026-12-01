export const REWARD_OFFERS = [
  { id: 'visa-everything', title: '15% off on everything', message: 'paying with VISA', image: 'percent' },
  { id: 'visa-scheduled', title: '15% off on everything', message: 'paying with VISA', image: 'calendar' },
]

/**
 * Clay tier/level-1…5 palette (not in the vendored Driver theme).
 * `solid` and `bg` are sampled from the Bolt Rewards Discovery board; Silver and Gold `text` / `bg`
 * come from the Rewards design. Bronze, Platinum and Diamond `text` are darkened `solid` shades.
 * `bg` (tier/level-N/bg-secondary) also tints the blurred ellipses behind the profile header.
 */
export const TIER_COLORS = {
  bronze: { solid: '#C57E37', text: '#8A4E14', bg: '#FBEEE3' },
  silver: { solid: '#7B91A2', text: 'rgba(0, 32, 55, 0.68)', bg: 'rgba(0, 77, 141, 0.08)' },
  gold: { solid: '#E7AD3C', text: '#8A5D00', bg: 'rgba(243, 173, 32, 0.28)' },
  platinum: { solid: '#687AAF', text: '#3F4F8C', bg: '#E0E8FC' },
  diamond: { solid: '#3F4D63', text: '#2E3B52', bg: '#E0F3FB' },
}
