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

/* ─── Rewards status ────────────────────────────────────────────── */

/**
 * Grace period: a quality metric slipped past the tier's limit; rewards stay on until the grace end
 * date while the driver fixes it. Inactive: the grace period ran out, so rewards are off until the
 * metric is back within the limit. Bronze has no quality limits, so it is always active.
 */
export const REWARDS_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'grace', label: 'Grace period' },
  { id: 'inactive', label: 'Inactive' },
]

const GRACE_END = 'Dec 5'
const GRACE_DAYS_LEFT = 2
/** Like the Rewards design, the slipped metric is the cancellation rate, 2 points over the tier's limit. */
const SLIPPED_METRIC = 'cancellation'
const SLIP = 2

const effectiveStatus = (driverTier, status) => (TIER_REQUIREMENTS[driverTier].quality ? status : 'active')

export function getDriverStats(driverTier, status = 'active') {
  const stats = DRIVER_STATS[driverTier]
  if (effectiveStatus(driverTier, status) === 'active') return stats
  return { ...stats, [SLIPPED_METRIC]: TIER_REQUIREMENTS[driverTier].quality[SLIPPED_METRIC] + SLIP }
}

/** `null` while rewards are active; otherwise the copy for the profile notice and the Rewards status card. */
export function getRewardsStatus(driverTier, status) {
  const id = effectiveStatus(driverTier, status)
  if (id === 'active') return null
  const name = tierName(driverTier)
  const metric = QUALITY_METRICS.find((entry) => entry.id === SLIPPED_METRIC)
  const limit = metric.format(TIER_REQUIREMENTS[driverTier].quality[SLIPPED_METRIC])
  const current = metric.format(getDriverStats(driverTier, id)[SLIPPED_METRIC])
  const metricName = metric.label.toLowerCase()
  const isGrace = id === 'grace'

  return {
    id,
    metric: { id: metric.id, label: metric.label, current, limit, badge: `Limit for ${name}: ${limit}` },
    notice: {
      title: isGrace ? `Your ${name} Rewards are in a grace period until ${GRACE_END}` : `Your ${name} Rewards are inactive`,
      message: isGrace
        ? `Improve your ${metricName} to keep your rewards`
        : `Improve your ${metricName} to unlock the rewards`,
    },
    card: {
      title: isGrace ? `Grace period until ${GRACE_END}` : `${name} Rewards are inactive`,
      chip: isGrace ? `${GRACE_DAYS_LEFT} days left` : null,
      message: isGrace
        ? `Your ${metricName} is over the ${name} limit. Bring it down to ${limit} or less by ${GRACE_END} to keep your rewards.`
        : `Your ${metricName} stayed over the ${name} limit after the grace period. Bring it down to ${limit} or less to unlock your rewards again.`,
    },
    rewardsSubtitle: isGrace ? `Active until ${GRACE_END}` : `Paused until your ${metricName} is ${limit} or less`,
  }
}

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

function requirementsSubtitle(tier, driverTier, status) {
  if (tier === driverTier && TIER_REQUIREMENTS[tier].quality) {
    if (status === 'inactive') return 'Meet every requirement to unlock your rewards again'
    if (status === 'grace') return `Meet every requirement by ${GRACE_END} to keep your rewards`
  }
  if (tier === driverTier) return 'Your current tier this month'
  if (tier === 'bronze') return 'Entry tier, open to every driver'
  if (isTierReached(tier, driverTier)) return `You’ve already passed ${tierName(tier)}`
  return 'Meet all requirements by 30 Nov'
}

export function getTierRequirements(tier, driverTier, status = 'active') {
  const rows = requirementRows(TIER_REQUIREMENTS[tier], getDriverStats(driverTier, status))
  return {
    title: `${tierName(tier)} requirements`,
    subtitle: requirementsSubtitle(tier, driverTier, status),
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

  { id: 'scheduled', category: 'access', from: 'silver', status: 'planned', title: 'Scheduled rides', subtitle: 'Accept rides booked in advance.' },
  { id: 'net-price', category: 'access', from: 'gold', status: 'live', title: 'Net price and route preview', subtitle: 'See your net earnings and route before you accept.' },
  {
    id: 'scheduled-early',
    category: 'access',
    from: 'gold',
    status: 'planned',
    title: 'Scheduled rides early access',
    subtitle: 'See scheduled rides before other drivers.',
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
const PARTNERS = [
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
]

/** Partner discounts at `tier`'s rates; Bronze has none. */
export function getDiscounts(tier, driverTier) {
  const rates = PARTNER_DISCOUNTS[tier]
  if (!rates) return null
  return {
    title: 'Discounts',
    subtitle: `${PARTNERS.length} in total`,
    pageSubtitle: isTierReached(tier, driverTier)
      ? `Your ${tierName(tier)} partner rates`
      : `Unlock these rates when you reach ${tierName(tier)}`,
    partners: PARTNERS.map((partner) => ({ ...partner, discount: `${rates[partner.id]}%` })),
  }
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
    hasDetail: hasBenefitDetail(benefit.id),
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
    discounts: hasDiscounts ? getDiscounts(tier, driverTier) : null,
    sections,
  }
}

/* ─── Profile summary ───────────────────────────────────────────── */

/**
 * What the profile Rewards tab shows: the next tier to unlock (or Diamond to keep) and its new rewards.
 * While inactive the driver works toward their own tier again, so it shows that tier's paused rewards.
 */
export function getUnlockSummary(driverTier, status = 'active') {
  const relock = effectiveStatus(driverTier, status) === 'inactive'
  const target = relock ? driverTier : (nextTier(driverTier) ?? driverTier)
  const isTop = !relock && target === driverTier
  const { rows } = getTierRequirements(target, driverTier, status).progress
  const [pointsRow, ...qualityRows] = rows
  const unmet = rows.filter((row) => row.met === false).length
  const focusFirst = [...qualityRows].sort((a, b) => Number(a.met) - Number(b.met))

  const rewards = BENEFITS.filter((benefit) => !benefit.kind && availableAt(benefit, target))
    .map((benefit) => resolveVersion(benefit, target, driverTier))
    .filter((benefit) => benefit.unlocksAt === target)

  let subtitle = unmet === 0 ? `You meet every ${tierName(target)} requirement` : `Focus on ${unmet} of ${rows.length} requirements`
  if (relock) subtitle = `Meet every requirement to unlock your rewards again`
  let rewardsSubtitle = isTop ? `${rewards.length} rewards unlocked at ${tierName(target)}` : `${rewards.length} more rewards to unlock`
  if (relock) rewardsSubtitle = `${rewards.length} rewards paused`

  return {
    target,
    isTop,
    relock,
    subtitle,
    rows: focusFirst,
    pointsRow,
    points: getDriverStats(driverTier, status).points,
    pointsTarget: TIER_REQUIREMENTS[target].points,
    rewards: { subtitle: rewardsSubtitle, items: rewards.slice(0, 3), locked: relock },
  }
}

/* ─── Current tier highlights ───────────────────────────────────── */

const commissionCard = (tier) => ({
  id: 'commission',
  value: `${COMMISSION_CASHBACK[tier]}%`,
  title: 'Commission cashback',
  message: 'After 150 rides',
})

/** Opens the discounts list rather than a benefit page. */
const fuelCard = (tier) => ({
  id: 'fuel',
  value: `${PARTNER_DISCOUNTS[tier]['circle-k']}%`,
  title: 'Fuel discount',
  message: 'At Circle K and Shell',
  image: 'gasStation',
  opensDiscounts: true,
})

/** The profile's "Your … rewards" cards: each tier's top 3 benefits from the board (Bronze has only 2). */
const TIER_HIGHLIGHTS = {
  bronze: [
    { id: 'early-cashout', value: 'Free', title: 'Early cashout', message: '1 free early cashout' },
    { id: 'destination', value: '1 a day', title: 'Destination trips', message: 'Trips towards your destination' },
  ],
  silver: [
    commissionCard('silver'),
    fuelCard('silver'),
    { id: 'support', value: 'Faster', title: 'Priority support', message: 'Get to an agent sooner' },
  ],
  gold: [
    commissionCard('gold'),
    { id: 'airport-queue', value: 'Priority', title: 'Airport queue', message: 'Move up the queue faster' },
    fuelCard('gold'),
  ],
  platinum: [
    commissionCard('platinum'),
    { id: 'area-preference', value: 'Top areas', title: 'Area preference', message: 'In the areas you prefer' },
    fuelCard('platinum'),
  ],
  diamond: [
    commissionCard('diamond'),
    { id: 'tier-protection', value: 'Protected', title: 'Tier protection', message: 'Keep Diamond after a bad month' },
    fuelCard('diamond'),
  ],
}

export const getTierHighlights = (driverTier) =>
  TIER_HIGHLIGHTS[driverTier].map((card) => ({ ...card, image: card.image ?? BENEFIT_DETAILS[card.id].image }))

/* ─── Benefit detail ────────────────────────────────────────────── */

/**
 * One entry per shown benefit. `image` is shared with the benefit's highlight card.
 * Entries without `tier` change with the tier (commission cashback), so the page is opened for a tier.
 *
 * `usage` is this month's use once the benefit is unlocked (prototype values). A `total` makes it a
 * meter ("5 of 8 used"); a `value` is a plain stat.
 */
const BENEFIT_DETAILS = {
  'early-cashout': {
    title: 'Free early cashout',
    description: 'Cash out your earnings before the weekly payout once a month, without the usual fee.',
    tier: 'bronze',
    image: 'moneyStack',
    usage: [{ label: 'Free early cashouts', used: 1, total: 1 }],
  },
  destination: {
    title: 'Trips towards your destination',
    description: 'Use destination tokens to get orders heading where you need to go.',
    tier: 'bronze',
    image: 'mapPin',
    usage: [{ label: 'Trips towards destination', used: 5, total: 8 }],
  },
  support: {
    title: 'Priority support',
    description: 'Your support requests skip ahead in the queue, so you reach an agent sooner.',
    tier: 'silver',
    image: 'chat',
    usage: [
      { label: 'Priority requests', value: '2' },
      { label: 'Average wait', value: '3 min' },
    ],
  },
  'gold-trial': {
    title: 'Gold+ trial',
    description: 'When you’re close to Gold, try Gold benefits for a week before you reach it.',
    tier: 'silver',
    image: 'hourglass',
    usage: [{ label: 'Trial days', used: 3, total: 7 }],
  },
  'tier-protection': {
    title: 'Tier protection',
    description: 'Keep your Diamond tier through one bad month, without losing your benefits.',
    tier: 'diamond',
    image: 'shield',
    usage: [{ label: 'Protected months', used: 0, total: 1, period: 'this year' }],
  },
  commission: {
    title: 'Commission cashback',
    description: (tier) =>
      `Get ${COMMISSION_CASHBACK[tier]}% of your commission back once you complete 150 rides in a month.`,
    image: 'walletCoins',
    usage: (tier) => [
      { label: 'Rides', used: 112, total: 150, end: '112 of 150 rides', caption: '38 more rides until cashback starts' },
      { label: 'Cashback rate', value: `${COMMISSION_CASHBACK[tier]}%` },
    ],
  },
  'busy-hour': {
    title: 'Busy-hour cashback',
    description: 'Earn extra cashback on every ride you complete during busy hours.',
    tier: 'gold',
    image: 'clock',
    usage: [
      { label: 'Busy-hour rides', value: '18' },
      { label: 'Busy hours driven', value: '11 h' },
    ],
  },
  'airport-queue': {
    title: 'Airport queue priority',
    description: 'Move up the airport queue faster and get your next order sooner.',
    tier: 'gold',
    image: 'airport',
    usage: [
      { label: 'Priority airport pickups', value: '6' },
      { label: 'Average time saved', value: '14 min' },
    ],
  },
  'airport-rematch': {
    title: 'Airport rematch',
    description: 'After an airport drop-off, get priority for your next order from the airport.',
    tier: 'gold',
    image: 'plane',
    usage: [{ label: 'Rematches after drop-off', value: '4' }],
  },
  'short-trip': {
    title: 'Short-trip queue protection',
    description: 'Keep your airport queue spot when a pickup turns out to be a short trip.',
    tier: 'gold',
    image: 'parkingSign',
    usage: [{ label: 'Queue spots kept', used: 1, total: 3 }],
  },
  'area-preference': {
    title: 'Area preference',
    description: 'Get more orders in the areas you choose to drive in.',
    tier: 'platinum',
    image: 'areaMap',
    usage: [
      { label: 'Orders in your areas', value: '41' },
      { label: 'Share of all orders', value: '62%' },
    ],
  },
  scheduled: {
    title: 'Access to scheduled rides',
    description: 'Get access to Scheduled Rides that start within 6 hours from now and earn more with them.',
    tier: 'silver',
    image: 'carCalendar',
    usage: [{ label: 'Scheduled rides completed', value: '7' }],
  },
  'net-price': {
    title: 'Net price and route preview',
    description: 'See what you’ll earn after commission and the full route before you accept an order.',
    tier: 'gold',
    image: 'phoneCoins',
    usage: [{ label: 'Orders previewed', value: '214' }],
  },
  'scheduled-early': {
    title: 'Early access to scheduled rides',
    description: 'Get access to Scheduled Rides up to 7 days in advance instead of 6 hours.',
    tier: 'gold',
    image: 'carCalendar',
    usage: [{ label: 'Rides booked 1+ days ahead', value: '3' }],
  },
  'cash-toggle': {
    title: 'Cash payment toggle',
    description: 'Switch cash rides on or off whenever you like.',
    tier: 'gold',
    image: 'moneyBill',
    usage: [{ label: 'Days with cash rides off', value: '9' }],
  },
  'high-value': {
    title: 'High-value categories',
    description: 'Get access to ride categories that pay more per trip.',
    tier: 'gold',
    image: 'speedometer',
    usage: [{ label: 'High-value rides', value: '12' }],
  },
  'auto-accept': {
    title: 'More auto-accept filters',
    description: 'Choose which orders are accepted automatically with extra filters.',
    tier: 'gold',
    image: 'phoneCheck',
    usage: [{ label: 'Auto-accepted orders', value: '57' }],
  },
  'bolt-food': {
    title: 'Bolt Food discount',
    description: 'Save on your own Bolt Food orders.',
    tier: 'gold',
    image: 'coupon',
    usage: [{ label: 'Discounted orders', used: 2, total: 4 }],
  },
  'bolt-plus': {
    title: '3 months of Bolt Plus',
    description: 'Get a free Bolt Plus membership for 3 months.',
    tier: 'gold',
    image: 'giftBox',
    usage: [{ label: 'Free months', used: 1, total: 3, period: 'so far' }],
  },
  'bolt-money': {
    title: 'Bolt Money card cashback',
    description: 'Get cashback when you pay for fuel and EV charging with your Bolt Money card.',
    tier: 'gold',
    image: 'bankCard',
    usage: [{ label: 'Payments with cashback', value: '12' }],
  },
  'most-wanted-brands': {
    title: 'Most wanted brands',
    description: 'Deals from top brands on fuel, groceries, mobile and health.',
    tier: 'silver',
    image: 'ticket',
    usage: [{ label: 'Deals redeemed', value: '3' }],
  },
}

export const hasBenefitDetail = (benefitId) => benefitId in BENEFIT_DETAILS

const usageRow = ({ label, used, total, value, end, caption, period = 'this month' }) =>
  total === undefined
    ? { label, value }
    : {
        label,
        ratio: used / total,
        end: end ?? `${used} of ${total} used`,
        caption: caption ?? `${total - used} left ${period}`,
      }

/**
 * The benefit page for `tier`'s version of the benefit: this month's use once the driver has it,
 * otherwise the driver's progress toward that tier.
 */
export function getBenefitDetail(benefitId, tier, driverTier, status = 'active') {
  const detail = BENEFIT_DETAILS[benefitId]
  const unlocksAt = detail.tier ?? tier
  const { progress } = getTierRequirements(unlocksAt, driverTier, status)
  const [points, ...otherRows] = progress.rows
  return {
    title: detail.title,
    description: typeof detail.description === 'function' ? detail.description(unlocksAt) : detail.description,
    image: detail.image,
    tier: unlocksAt,
    reached: isTierReached(unlocksAt, driverTier),
    usage: (typeof detail.usage === 'function' ? detail.usage(unlocksAt) : detail.usage).map(usageRow),
    requirementsSubtitle: progress.subtitle,
    points,
    otherRows,
    driverPoints: DRIVER_STATS[driverTier].points,
  }
}
