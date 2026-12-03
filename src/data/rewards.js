/**
 * Clay tier/level-1…5 palette (not in the vendored Driver theme).
 * `solid` and `bg` are sampled from the Bolt Rewards Discovery board; Silver and Gold `text` / `bg`
 * come from the Rewards design. Bronze, Platinum and Diamond `text` are darkened `solid` shades.
 * `bg` (tier/level-N/bg-secondary) also tints the blurred ellipses behind the profile header.
 * `onSolid` is the label colour on a `solid` fill; Gold is too light for white text.
 */
export const TIER_COLORS = {
  bronze: { solid: '#C57E37', text: '#8A4E14', bg: '#FBEEE3', onSolid: '#FFFFFF' },
  silver: { solid: '#7B91A2', text: 'rgba(0, 32, 55, 0.68)', bg: 'rgba(0, 77, 141, 0.08)', onSolid: '#FFFFFF' },
  gold: { solid: '#E7AD3C', text: '#8A5D00', bg: 'rgba(243, 173, 32, 0.28)', onSolid: '#3D2900' },
  platinum: { solid: '#687AAF', text: '#3F4F8C', bg: '#E0E8FC', onSolid: '#FFFFFF' },
  diamond: { solid: '#3F4D63', text: '#2E3B52', bg: '#E0F3FB', onSolid: '#FFFFFF' },
}

/** Header gradient while a tier's rewards are inactive. */
export const INACTIVE_HEADER_COLOR = 'rgba(0, 0, 0, 0.08)'
