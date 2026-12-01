/**
 * Tier requirements and benefits from the "Bolt Rewards: tiers, requirements and benefits" board
 * (FigJam 1UFTJ6lHWitWhIn7RRNFBr, node 2145:830), laid out like the Gold screens (Figma 101:12590).
 */

export const TIER_LADDER_ORDER = [
  { tier: 'bronze', name: 'Bronze' },
  { tier: 'silver', name: 'Silver' },
  { tier: 'gold', name: 'Gold' },
  { tier: 'platinum', name: 'Platinum' },
  { tier: 'diamond', name: 'Diamond' },
]

export const DEFAULT_DRIVER_TIER = 'silver'

const TIERS = TIER_LADDER_ORDER.map(({ tier }) => tier)
const TIER_RANK = Object.fromEntries(TIERS.map((tier, index) => [tier, index]))
const TIER_NAMES = Object.fromEntries(TIER_LADDER_ORDER.map(({ tier, name }) => [tier, name]))

export const tierName = (tier) => TIER_NAMES[tier]
export const tierRank = (tier) => TIER_RANK[tier]
export const isTierReached = (tier, driverTier) => TIER_RANK[tier] <= TIER_RANK[driverTier]
/** Next tier up, or `null` at Diamond. */
export const nextTier = (tier) => TIERS[TIER_RANK[tier] + 1] ?? null

/* ─── Driver ────────────────────────────────────────────────────── */

/**
 * Each profile meets its own tier's bar below and 2 of the next tier's 4 (missing points and acceptance).
 * Silver matches the Gold design.
 */
const DRIVER_STATS = {
  bronze: { points: 160, acceptance: 55, cancellation: 7, rating: 4.62 },
  silver: { points: 340, acceptance: 65, cancellation: 5, rating: 4.82 },
  gold: { points: 540, acceptance: 74, cancellation: 4, rating: 4.86 },
  platinum: { points: 680, acceptance: 84, cancellation: 3, rating: 4.9 },
  diamond: { points: 820, acceptance: 93, cancellation: 2, rating: 4.95 },
}

export const getDriverStats = (driverTier) => DRIVER_STATS[driverTier]

/* ─── Requirements ──────────────────────────────────────────────── */

/**
 * The board gives points as city percentiles and exact quality bars only for Gold
 * (AR ≥ 70% · CR ≤ 6% · Rating ≥ 4.75). Point targets and the Silver / Platinum / Diamond
 * quality bars are prototype placeholders that keep that ordering.
 */
const TIER_REQUIREMENTS = {
  bronze: { percentile: null, points: 0, quality: null },
  silver: { percentile: 55, points: 300, quality: { acceptance: 60, cancellation: 8, rating: 4.6 } },
  gold: { percentile: 80, points: 480, quality: { acceptance: 70, cancellation: 6, rating: 4.75 } },
  platinum: { percentile: 90, points: 620, quality: { acceptance: 80, cancellation: 4, rating: 4.85 } },
  diamond: { percentile: 95, points: 760, quality: { acceptance: 90, cancellation: 3, rating: 4.9 } },
}

export const tierPointsTarget = (tier) => TIER_REQUIREMENTS[tier].points

/**
 * Where `points` sits on a coin ladder, given each coin's centre in px.
 * Between two coins the position is linear in points, so the fill ends at the driver's progress.
 */
export function ladderPosition(points, centers) {
  for (let index = TIERS.length - 1; index >= 0; index -= 1) {
    const tier = TIERS[index]
    const floor = TIER_REQUIREMENTS[tier].points
    if (points < floor) continue
    const next = TIERS[index + 1]
    if (!next) return centers[tier]
    const ratio = (points - floor) / (TIER_REQUIREMENTS[next].points - floor)
    return centers[tier] + ratio * (centers[next] - centers[tier])
  }
  return centers[TIERS[0]]
}

const QUALITY_METRICS = [
  { id: 'acceptance', label: 'Acceptance rate', format: (value) => `${value}%`, higherIsBetter: true },
  { id: 'cancellation', label: 'Cancellation rate', format: (value) => `${value}%`, higherIsBetter: false },
  { id: 'rating', label: 'Rating', format: (value) => value.toFixed(2), higherIsBetter: true },
]

const EARNING_POINTS = {
  title: 'How to earn points',
  subtitle: 'Points reset at the start of each month',
  items: [
    { id: 'regular', label: 'Regular order', value: '+1' },
    { id: 'optional', label: 'Optional order', value: '+5' },
    { id: 'auto-accepted', label: 'Auto-accepted order', value: '+5' },
    { id: 'scheduled', label: 'Scheduled order', value: '+5' },
    { id: 'busy-hours', label: 'Busy hours', value: '×2' },
  ],
}

export function formatMetric(id, value) {
  return QUALITY_METRICS.find((metric) => metric.id === id).format(value)
}

function requirementRows({ points, quality }, stats) {
  if (!quality) {
    return [
      { id: 'points', label: 'Points', note: 'No threshold' },
      { id: 'quality', label: 'Quality', note: 'No threshold' },
    ]
  }

  const pointsRow = {
    id: 'points',
    label: 'Points',
    current: String(stats.points),
    target: String(points),
    met: stats.points >= points,
  }
  const qualityRows = QUALITY_METRICS.map(({ id, label, format, higherIsBetter }) => {
    const current = stats[id]
    const target = quality[id]
    return {
      id,
      label,
      current: format(current),
      target: format(target),
      met: higherIsBetter ? current >= target : current <= target,
    }
  })
  return [pointsRow, ...qualityRows]
}

function progressSubtitle(rows) {
  const scored = rows.filter((row) => row.met !== undefined)
  if (scored.length === 0) return 'No requirements at this tier'
  const met = scored.filter((row) => row.met).length
  return met === scored.length ? `All ${met} requirements met` : `${met} of ${scored.length} requirements met`
}

function requirementsSubtitle(tier, driverTier) {
  if (tier === driverTier) return 'Your current tier this month'
  if (tier === 'bronze') return 'Entry tier, open to every driver'
  if (isTierReached(tier, driverTier)) return `You’ve already passed ${tierName(tier)}`
  return 'Meet all requirements by 30 Nov'
}

export function getTierRequirements(tier, driverTier) {
  const rows = requirementRows(TIER_REQUIREMENTS[tier], DRIVER_STATS[driverTier])
  return {
    title: `${tierName(tier)} requirements`,
    subtitle: requirementsSubtitle(tier, driverTier),
    progress: { title: 'Your progress', subtitle: progressSubtitle(rows), rows },
    earning: EARNING_POINTS,
  }
}

/* ─── Benefits ──────────────────────────────────────────────────── */

const CATEGORIES = [
  { id: 'everyday', title: 'Everyday basics' },
  { id: 'earnings', title: 'More earnings' },
  { id: 'priority', title: 'Priority and better trips' },
  { id: 'access', title: 'Access and control' },
  { id: 'lifestyle', title: 'Lifestyle savings' },
]

/** Like the Gold design, only Live and Planned items are shown; Idea and Blocked stay off-screen. */
const SHOWN_STATUSES = new Set(['live', 'planned'])

const COMMISSION_CASHBACK = { silver: 0.3, gold: 0.8, platinum: 1.6, diamond: 2.4 }

/** Partner discounts grow with the tier; the board lists the partners, the rates are prototype values. */
const PARTNER_DISCOUNTS = {
  silver: { 'circle-k': 5, shell: 3 },
  gold: { 'circle-k': 8, shell: 5 },
  platinum: { 'circle-k': 10, shell: 7 },
  diamond: { 'circle-k': 15, shell: 10 },
}

const commission = (tier) => `${COMMISSION_CASHBACK[tier]}% cashback on commission after 150 rides.`

/**
 * `from` is the tier where a benefit unlocks, `until` the last tier that has it. `versions` lists
 * upgrades (e.g. a higher cashback rate) by the tier they unlock at.
 */
const BENEFITS = [
  { id: 'early-cashout', category: 'everyday', from: 'bronze', status: 'live', title: 'Early cashout', subtitle: '1 free early cashout.' },
  { id: 'destination', category: 'everyday', from: 'bronze', status: 'live', title: 'Trips towards destination', subtitle: '1 destination token per day.' },
  { id: 'support', category: 'everyday', from: 'silver', status: 'live', title: 'Priority support', subtitle: 'Faster routing to customer support.' },
  {
    id: 'gold-trial',
    category: 'everyday',
    from: 'silver',
    until: 'silver',
    status: 'planned',
    title: 'Gold+ trial',
    subtitle: 'Try Gold benefits when you’re close to Gold.',
  },
  { id: 'tier-protection', category: 'everyday', from: 'diamond', status: 'planned', title: 'Tier protection', subtitle: 'Keep your tier through a bad month.' },

  {
    id: 'commission',
    category: 'earnings',
    from: 'silver',
    status: 'live',
    title: 'Commission cashback',
    versions: [
      { from: 'silver', subtitle: commission('silver') },
      { from: 'gold', subtitle: commission('gold') },
      { from: 'platinum', subtitle: commission('platinum') },
      { from: 'diamond', subtitle: commission('diamond') },
    ],
  },
  { id: 'busy-hour', category: 'earnings', from: 'gold', status: 'planned', title: 'Busy-hour cashback', subtitle: 'Extra cashback on rides in busy hours.' },
  { id: 'tiered-campaigns', category: 'earnings', from: 'gold', status: 'idea', title: 'Tiered campaigns', subtitle: 'Bonuses and campaign access by tier.' },
  { id: 'tiered-cash-bonus', category: 'earnings', from: 'platinum', status: 'blocked', title: 'Tiered cash bonus', subtitle: 'Cash bonus by tier.' },
  { id: 'tiered-commission', category: 'earnings', from: 'diamond', status: 'blocked', title: 'Tiered commission', subtitle: 'Lower commission for top drivers.' },

  { id: 'airport-queue', category: 'priority', from: 'gold', status: 'planned', title: 'Airport queue priority', subtitle: 'Move up the airport queue faster.' },
  { id: 'airport-rematch', category: 'priority', from: 'gold', status: 'planned', title: 'Airport rematch', subtitle: 'Priority for a new order after an airport drop-off.' },
  { id: 'short-trip', category: 'priority', from: 'gold', status: 'planned', title: 'Short-trip queue protection', subtitle: 'Keep your airport queue spot after a short trip.' },
  { id: 'area-preference', category: 'priority', from: 'platinum', status: 'planned', title: 'Area preference', subtitle: 'Get more orders in your preferred areas.' },

  { id: 'scheduled', category: 'access', from: 'silver', status: 'planned', title: 'Scheduled rides', subtitle: 'Accept rides booked in advance.', detail: 'scheduled' },
  { id: 'net-price', category: 'access', from: 'gold', status: 'live', title: 'Net price and route preview', subtitle: 'See your net earnings and route before you accept.' },
  {
    id: 'scheduled-early',
    category: 'access',
    from: 'gold',
    status: 'planned',
    title: 'Scheduled rides early access',
    subtitle: 'See scheduled rides before other drivers.',
    detail: 'scheduled-early',
  },
  { id: 'cash-toggle', category: 'access', from: 'gold', status: 'planned', title: 'Cash payment toggle', subtitle: 'Switch cash rides on or off.' },
  { id: 'high-value', category: 'access', from: 'gold', status: 'planned', title: 'High-value categories', subtitle: 'Access ride categories that pay more.' },
  { id: 'auto-accept', category: 'access', from: 'gold', status: 'planned', title: 'More auto-accept filters', subtitle: 'Extra filters for auto-accepted orders.' },

  { id: 'partner-offers', category: 'lifestyle', from: 'silver', status: 'live', kind: 'discounts' },
  { id: 'bolt-food', category: 'lifestyle', from: 'gold', status: 'planned', title: 'Bolt Food discount', subtitle: 'Save on Bolt Food orders.' },
  { id: 'bolt-plus', category: 'lifestyle', from: 'gold', status: 'planned', title: '3 months of Bolt Plus', subtitle: 'Free Bolt Plus membership for 3 months.' },
  { id: 'bolt-money', category: 'lifestyle', from: 'gold', status: 'planned', title: 'Bolt Money card cashback', subtitle: 'Cashback on fuel and EV charging.' },
  {
    id: 'most-wanted-brands',
    category: 'lifestyle',
    from: 'silver',
    status: 'planned',
    title: 'Most wanted brands',
    subtitle: 'Deals from top brands on fuel, groceries, mobile and health.',
  },
]

/** Partner card offsets are Figma px inside the 312×118 card; the two cards differ. */
const DISCOUNTS = {
  title: 'Discounts',
  subtitle: '3 in total',
  partners: [
    {
      id: 'circle-k',
      name: 'Circle K',
      description: 'Discounts for goods, cleaning\nservice and fuel',
      logo: 'circleK',
      layout: { contentTop: 16, badge: { left: 34, top: 71, width: 43 } },
    },
    {
      id: 'shell',
      name: 'Shell',
      description: 'Fuel discounts, goods and cleaning',
      logo: 'shell',
      layout: { contentTop: 23, badge: { left: 32, top: 74, width: 47 } },
    },
  ],
}

const availableAt = (benefit, tier) =>
  SHOWN_STATUSES.has(benefit.status) &&
  TIER_RANK[benefit.from] <= TIER_RANK[tier] &&
  (!benefit.until || TIER_RANK[tier] <= TIER_RANK[benefit.until])

function resolveVersion(benefit, tier, driverTier) {
  const version = benefit.versions?.findLast((entry) => TIER_RANK[entry.from] <= TIER_RANK[tier])
  const unlocksAt = version?.from ?? benefit.from
  return {
    id: benefit.id,
    title: benefit.title,
    subtitle: version?.subtitle ?? benefit.subtitle,
    detail: benefit.detail,
    unlocksAt,
    locked: !isTierReached(unlocksAt, driverTier),
  }
}

function benefitsSubtitle(tier, driverTier) {
  if (tier === driverTier) return 'Your current benefits'
  if (isTierReached(tier, driverTier)) return 'Available to you now'
  return `Unlock when you reach ${tierName(tier)}`
}

export function getTierBenefits(tier, driverTier) {
  const available = BENEFITS.filter((benefit) => availableAt(benefit, tier))
  const hasDiscounts = available.some((benefit) => benefit.kind === 'discounts')

  const sections = CATEGORIES.map(({ id, title }) => {
    const entries = available.filter((benefit) => benefit.category === id)
    return {
      id,
      title,
      subtitle: `${entries.length} in total`,
      items: entries.filter((benefit) => !benefit.kind).map((benefit) => resolveVersion(benefit, tier, driverTier)),
    }
  }).filter((section) => section.items.length > 0)

  return {
    title: `${tierName(tier)} benefits`,
    subtitle: benefitsSubtitle(tier, driverTier),
    discounts: hasDiscounts
      ? {
          ...DISCOUNTS,
          partners: DISCOUNTS.partners.map((partner) => ({
            ...partner,
            discount: `${PARTNER_DISCOUNTS[tier][partner.id]}%`,
          })),
        }
      : null,
    sections,
  }
}

/* ─── Profile summary ───────────────────────────────────────────── */

/** What the profile Rewards tab shows: the next tier to unlock (or Diamond to keep) and its new rewards. */
export function getUnlockSummary(driverTier) {
  const target = nextTier(driverTier) ?? driverTier
  const isTop = target === driverTier
  const { rows } = getTierRequirements(target, driverTier).progress
  const qualityRows = rows.filter((row) => row.id !== 'points')
  const unmet = rows.filter((row) => row.met === false).length

  const rewards = BENEFITS.filter((benefit) => !benefit.kind && availableAt(benefit, target))
    .map((benefit) => resolveVersion(benefit, target, driverTier))
    .filter((benefit) => benefit.unlocksAt === target)

  return {
    target,
    isTop,
    subtitle: unmet === 0 ? `You meet every ${tierName(target)} requirement` : `Focus on ${unmet} of ${rows.length} requirements`,
    focus: qualityRows.find((row) => !row.met) ?? qualityRows[0],
    points: DRIVER_STATS[driverTier].points,
    pointsTarget: TIER_REQUIREMENTS[target].points,
    rewards: {
      subtitle: isTop ? `${rewards.length} rewards unlocked at ${tierName(target)}` : `${rewards.length} more rewards to unlock`,
      items: rewards.slice(0, 3),
    },
  }
}

/* ─── Current tier highlights ───────────────────────────────────── */

const commissionCard = (tier) => ({
  id: 'commission',
  value: `${COMMISSION_CASHBACK[tier]}%`,
  title: 'Commission cashback',
  message: 'After 150 rides',
  image: 'walletCoins',
})

const fuelCard = (tier) => ({
  id: 'fuel',
  value: `${PARTNER_DISCOUNTS[tier]['circle-k']}%`,
  title: 'Fuel discount',
  message: 'At Circle K and Shell',
  image: 'gasStation',
})

const airportCard = {
  id: 'airport-queue',
  value: 'Priority',
  title: 'Airport queue',
  message: 'Move up the queue faster',
  image: 'airport',
}

/** The profile's "Your … rewards" cards: each tier's headline benefits from the board. */
const TIER_HIGHLIGHTS = {
  bronze: [
    { id: 'early-cashout', value: 'Free', title: 'Early cashout', message: '1 free early cashout', image: 'moneyStack' },
    { id: 'destination', value: '1 a day', title: 'Destination trips', message: 'Trips towards your destination', image: 'mapPin' },
  ],
  silver: [
    commissionCard('silver'),
    fuelCard('silver'),
    { id: 'support', value: 'Faster', title: 'Priority support', message: 'Get to an agent sooner', image: 'chat' },
    { id: 'scheduled', value: '6 hours', title: 'Scheduled rides', message: 'See rides booked ahead', image: 'clock' },
  ],
  gold: [
    commissionCard('gold'),
    airportCard,
    fuelCard('gold'),
    { id: 'bolt-plus', value: '3 months', title: 'Bolt Plus', message: 'Free membership', image: 'giftBox' },
    { id: 'scheduled-early', value: '7 days', title: 'Early scheduled rides', message: 'See rides before others', image: 'hourglass' },
  ],
  platinum: [
    commissionCard('platinum'),
    { id: 'area-preference', value: 'Top areas', title: 'Area preference', message: 'In the areas you prefer', image: 'areaMap' },
    fuelCard('platinum'),
    { id: 'bolt-money', value: 'Cashback', title: 'Bolt Money card', message: 'On fuel and EV charging', image: 'bankCard' },
  ],
  diamond: [
    commissionCard('diamond'),
    { id: 'tier-protection', value: 'Protected', title: 'Tier protection', message: 'Keep Diamond after a bad month', image: 'shield' },
    fuelCard('diamond'),
    airportCard,
  ],
}

export const getTierHighlights = (driverTier) => TIER_HIGHLIGHTS[driverTier]

/* ─── Benefit detail ────────────────────────────────────────────── */

export const BENEFIT_DETAILS = {
  'scheduled-early': {
    title: 'Early access to scheduled rides',
    description: 'Get access to Scheduled Rides up to 7 days in advance instead of 6 hours.',
    tier: 'gold',
    illustration: { width: 179, height: 116, crop: { left: '12.64%', top: '0%', width: '87.57%', height: '100%' } },
  },
  scheduled: {
    title: 'Access to scheduled rides',
    description: 'Get access to Scheduled Rides that start within 6 hours from now and earn more with them.',
    tier: 'silver',
    illustration: { width: 175, height: 115, crop: { left: '10.86%', top: '-0.19%', width: '89.14%', height: '100.38%' } },
  },
}

/** The detail page's "Unlock benefit with …" block for the driver's current stats. */
export function getBenefitUnlock(benefitId, driverTier) {
  const detail = BENEFIT_DETAILS[benefitId]
  const { progress } = getTierRequirements(detail.tier, driverTier)
  const row = (id) => progress.rows.find((entry) => entry.id === id)
  return {
    ...detail,
    reached: isTierReached(detail.tier, driverTier),
    requirementsSubtitle: progress.subtitle,
    points: row('points'),
    acceptance: row('acceptance'),
    driverPoints: DRIVER_STATS[driverTier].points,
  }
}
