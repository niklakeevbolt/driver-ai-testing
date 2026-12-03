import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { GhostButton, Tabs } from '@ui'
import iconCross from '../assets/profile/icon-cross.svg'
import iconSettings from '../assets/profile/icon-settings.svg'
import iconChevronForward from '../assets/profile/icon-chevron-forward.svg'
import iconChevronRightSmall from '../assets/profile/icon-chevron-right-small.svg'
import iconStar from '../assets/profile/icon-star.svg'
import iconQuote from '../assets/profile/icon-quote.svg'
import BenefitDetailPage from '../components/profile/BenefitDetailPage.jsx'
import CardDivider from '../components/profile/CardDivider.jsx'
import DiscountsPage from '../components/profile/DiscountsPage.jsx'
import HeaderGradient from '../components/profile/HeaderGradient.jsx'
import PushedPage, { PUSHED_PAGE_EXIT_MS } from '../components/profile/PushedPage.jsx'
import RewardsPage from '../components/profile/RewardsPage.jsx'
import RewardsPanel from '../components/profile/RewardsPanel.jsx'
import { LimitBadge, RewardsNotice, StatusIcon } from '../components/profile/RewardsStatus.jsx'
import TierBenefitsPage from '../components/profile/TierBenefitsPage.jsx'
import TierRequirementsPage from '../components/profile/TierRequirementsPage.jsx'
import SectionHeader from '../components/profile/SectionHeader.jsx'
import TierDiamond from '../components/profile/TierDiamond.jsx'
import SlidingTabPanels from '../components/SlidingTabPanels.jsx'
import { useCountry } from '../context/CountryContext.jsx'
import { useDriverTier } from '../context/DriverTierContext.jsx'
import { COMPLIMENTS, METRICS, PROFILE } from '../data/profile.js'
import { INACTIVE_HEADER_COLOR, TIER_COLORS } from '../data/rewards.js'
import { formatMetric, tierName } from '../data/tierFlow.js'

function MetricCard({ label, value, icon, badge, stackLabel = false, className = '' }) {
  return (
    <button
      type="button"
      className={`flex flex-col rounded-[12px] bg-neutral-secondary px-4 py-3 text-left ${className}`}
    >
      <div className="flex w-full flex-1 flex-col justify-between gap-1">
        <div className="flex w-full items-start justify-between">
          <span
            className={`min-w-0 bolt-font-body-s-regular text-primary ${stackLabel ? 'w-min' : 'flex-1'}`}
          >
            {label}
          </span>
          <img alt="" src={iconChevronRightSmall} className="size-5 shrink-0" />
        </div>
        <div className="flex items-center gap-2">
          {icon ? <img alt="" src={icon} className="size-6 shrink-0" /> : null}
          <span className="whitespace-nowrap bolt-font-heading-m-accent text-primary">{value}</span>
        </div>
        {badge ? <LimitBadge>{badge}</LimitBadge> : null}
      </div>
    </button>
  )
}

function ComplimentRow({ text, separator }) {
  return (
    <div className="relative py-3">
      <div className="flex min-h-8 items-center">
        <img alt="" src={iconQuote} className="mr-3 size-6 shrink-0" />
        <p className="min-w-0 flex-1 py-0.5 bolt-font-body-m-compact-regular text-primary">{text}</p>
      </div>
      {separator ? (
        <span className="absolute inset-x-0 bottom-0 border-b border-separator" aria-hidden="true" />
      ) : null}
    </div>
  )
}

/** In a grace period or inactive state (Figma 160:20782) the notice and the slipped metric lead the panel. */
function PerformancePanel({ stats, variant, rewardsStatus, onOpenRewards }) {
  const accepted = { ...METRICS.accepted, value: formatMetric('acceptance', stats.acceptance) }
  const cancelled = {
    label: variant === 'page' ? METRICS.driverScore.label : METRICS.cancelled.label,
    value: formatMetric('cancellation', stats.cancellation),
  }
  const rating = { label: METRICS.rating.label, value: formatMetric('rating', stats.rating), icon: iconStar }

  return (
    <div className="flex w-full flex-col pb-6">
      {rewardsStatus ? (
        <div className="flex w-full flex-col gap-2 px-6 py-7">
          <RewardsNotice rewardsStatus={rewardsStatus} onOpenRewards={onOpenRewards} />
          <MetricCard
            label={rewardsStatus.metric.label}
            value={rewardsStatus.metric.current}
            badge={rewardsStatus.metric.badge}
          />
          <div className="flex w-full gap-2">
            <MetricCard {...rating} className="min-w-0 flex-1" />
            <MetricCard label={accepted.label} value={accepted.value} className="min-w-0 flex-1" />
          </div>
        </div>
      ) : (
        <div className="flex w-full flex-col gap-2 px-6 py-7">
          <MetricCard {...rating} />
          <div className="flex w-full gap-2">
            <MetricCard label={accepted.label} value={accepted.value} stackLabel className="min-w-0 flex-1" />
            <MetricCard
              label={cancelled.label}
              value={cancelled.value}
              stackLabel={variant !== 'page'}
              className="min-w-0 flex-1"
            />
          </div>
        </div>
      )}

      <CardDivider />

      <SectionHeader
        size="s"
        title="Compliments"
        action="See all"
        actionClassName="text-action-primary"
      />
      <div className="px-6">
        <div className="rounded-[16px] border border-separator bg-layer-floor-1 p-3">
          {COMPLIMENTS.map((compliment, index) => (
            <ComplimentRow
              key={compliment.id}
              text={compliment.text}
              separator={index < COMPLIMENTS.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Push stack for the rewards flow; pages stay mounted while their exit slide runs. */
function usePageStack(initialPages = []) {
  const [pages, setPages] = useState(() =>
    initialPages.map((page, index) => ({ ...page, id: index + 1, leaving: false })),
  )
  const pagesRef = useRef(pages)
  const nextId = useRef(initialPages.length)
  const timers = useRef([])

  useLayoutEffect(() => {
    pagesRef.current = pages
  }, [pages])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const dismiss = useCallback((ids) => {
    if (ids.length === 0) return
    setPages((current) => current.map((page) => (ids.includes(page.id) ? { ...page, leaving: true } : page)))
    timers.current.push(
      setTimeout(() => setPages((current) => current.filter((page) => !ids.includes(page.id))), PUSHED_PAGE_EXIT_MS),
    )
  }, [])

  const push = useCallback((page) => {
    nextId.current += 1
    const id = nextId.current
    setPages((current) => [...current, { ...page, id, leaving: false }])
  }, [])

  const pop = useCallback(() => {
    const top = pagesRef.current.findLast((page) => !page.leaving)
    dismiss(top ? [top.id] : [])
  }, [dismiss])

  /** Closes every page above the topmost page of `type`, or the whole stack when there is none. */
  const popTo = useCallback(
    (type) => {
      const open = pagesRef.current.filter((page) => !page.leaving)
      const anchor = open.findLastIndex((page) => page.type === type)
      dismiss(open.slice(anchor + 1).map((page) => page.id))
    },
    [dismiss],
  )

  return { pages, push, pop, popTo }
}

function RewardsPill({ tier, locked, onClick }) {
  return (
    <button
      type="button"
      className="flex min-h-9 items-center justify-center gap-1 rounded-full bg-neutral-secondary px-3 py-2"
      onClick={onClick}
    >
      <span className="flex w-4 justify-end" aria-hidden="true">
        <TierDiamond size={20} style={{ color: TIER_COLORS[tier].text }} />
      </span>
      <span className="whitespace-nowrap bolt-font-body-s-accent text-primary">{tierName(tier)} rewards</span>
      {locked ? <StatusIcon status="inactive" size={16} className="text-secondary" /> : null}
    </button>
  )
}

/** `initialView: 'rewards'` opens straight on Rewards: the tab, or the pushed page in the page variant. */
export default function SidebarScreen({ goBack, initialView = null }) {
  const country = useCountry()
  const { tier: driverTier, stats, variant, rewardsStatus } = useDriverTier()
  const tierColors = TIER_COLORS[driverTier]
  const isRewardsPage = variant === 'page'
  const openOnRewards = initialView === 'rewards'
  const [tab, setTab] = useState(openOnRewards && !isRewardsPage ? 'rewards' : 'performance')
  const { pages, push, pop, popTo } = usePageStack(openOnRewards && isRewardsPage ? [{ type: 'rewards' }] : [])

  const openRequirements = (tier) => push({ type: 'requirements', tier })
  const openBenefits = (tier) => push({ type: 'benefits', tier })
  const openBenefit = (benefitId, tier) => push({ type: 'benefit', benefitId, tier })
  const openDiscounts = (tier) => push({ type: 'discounts', tier })
  const panelProps = {
    onOpenRequirements: openRequirements,
    onOpenBenefits: openBenefits,
    onOpenBenefit: openBenefit,
    onOpenDiscounts: openDiscounts,
  }

  function renderPage(page) {
    switch (page.type) {
      case 'rewards':
        return <RewardsPage onClose={pop} {...panelProps} />
      case 'requirements':
        return <TierRequirementsPage initialTier={page.tier} onBack={pop} />
      case 'benefits':
        return (
          <TierBenefitsPage
            initialTier={page.tier}
            onBack={pop}
            onOpenBenefit={openBenefit}
            onOpenDiscounts={openDiscounts}
          />
        )
      case 'benefit':
        return (
          <BenefitDetailPage
            benefitId={page.benefitId}
            tier={page.tier}
            onBack={pop}
            onOpenRewards={() => popTo('rewards')}
          />
        )
      case 'discounts':
        return <DiscountsPage tier={page.tier} onBack={pop} />
      default:
        return null
    }
  }

  function handleSwitchProfile() {
    // Prototype hook — wire to profile picker when available
  }

  const identity = (
    <>
      <div className="relative size-[88px] shrink-0">
        <div className="size-full overflow-hidden rounded-full border border-neutral-secondary">
          <img src={country.avatar} alt="" className="size-full object-cover" draggable={false} />
        </div>
        {isRewardsPage ? null : (
          <div className="absolute left-1/2 top-[74px] flex min-h-6 -translate-x-1/2 items-center gap-1 rounded-full bg-layer-floor-1 px-1.5 py-1 drop-shadow-[0px_2px_2px_rgba(0,0,0,0.25)]">
            <TierDiamond style={{ color: tierColors.text }} />
            <span className="whitespace-nowrap bolt-font-body-xs-compact-accent" style={{ color: tierColors.text }}>
              {tierName(driverTier)}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-1">
        <h1 className="whitespace-nowrap bolt-font-heading-s-accent text-primary">{PROFILE.name}</h1>
        <GhostButton onClick={handleSwitchProfile} className="flex items-center" aria-label="Switch profile">
          <span className="whitespace-nowrap bolt-font-body-m-compact-accent text-secondary">{PROFILE.fleet}</span>
          <span className="pl-0.5">
            <img alt="" src={iconChevronForward} className="size-5" />
          </span>
        </GhostButton>
      </div>
    </>
  )

  return (
    <div className="screen flex flex-col overflow-hidden bg-layer-floor-1">
      <div className="scroll-content relative min-h-0 flex-1 overflow-x-hidden">
        <HeaderGradient
          color={rewardsStatus?.id === 'inactive' ? INACTIVE_HEADER_COLOR : tierColors.bg}
          tops={isRewardsPage ? [-415, -294] : undefined}
        />

        <div className="relative h-[100px] w-full shrink-0 pt-11">
          <div className="flex h-14 items-center px-3 pt-2">
            <button
              type="button"
              className="flex size-12 items-center justify-center"
              aria-label="Close profile"
              onClick={goBack}
            >
              <img alt="" src={iconCross} className="size-6" />
            </button>
          </div>
          <button
            type="button"
            className="absolute right-6 top-[58px] flex size-9 items-center justify-center rounded-full bg-neutral-secondary"
            aria-label="Profile settings"
          >
            <img alt="" src={iconSettings} className="size-5" />
          </button>
        </div>

        {isRewardsPage ? (
          <div className="relative">
            <div className="flex w-full flex-col items-center gap-4 py-2">
              {identity}
              <RewardsPill
                tier={driverTier}
                locked={rewardsStatus?.id === 'inactive'}
                onClick={() => push({ type: 'rewards' })}
              />
            </div>
            <PerformancePanel
              stats={stats}
              variant={variant}
              rewardsStatus={rewardsStatus}
              onOpenRewards={() => push({ type: 'rewards' })}
            />
          </div>
        ) : (
          <>
            <div className="relative flex w-full shrink-0 flex-col items-center gap-4 pt-2">
              {identity}
              <Tabs.Root value={tab} onValueChange={setTab} className="w-full px-6">
                <Tabs.List className="w-full">
                  <Tabs.Tab value="performance" className="flex-1">
                    Performance
                  </Tabs.Tab>
                  <Tabs.Tab value="rewards" className="flex-1 gap-1">
                    Rewards
                    {rewardsStatus?.id === 'inactive' ? <StatusIcon status="inactive" size={16} /> : null}
                  </Tabs.Tab>
                  <Tabs.Indicator />
                </Tabs.List>
              </Tabs.Root>
            </div>

            <SlidingTabPanels
              activeTab={tab}
              className="relative"
              fitActive
              tabs={[
                {
                  id: 'performance',
                  content: (
                    <PerformancePanel
                      stats={stats}
                      variant={variant}
                      rewardsStatus={rewardsStatus}
                      onOpenRewards={() => setTab('rewards')}
                    />
                  ),
                },
                {
                  id: 'rewards',
                  content: <RewardsPanel {...panelProps} />,
                },
              ]}
            />
          </>
        )}
      </div>

      {pages.map((page) => (
        <PushedPage key={page.id} leaving={page.leaving}>
          {renderPage(page)}
        </PushedPage>
      ))}
    </div>
  )
}
