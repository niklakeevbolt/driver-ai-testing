/**
 * `fitActive`: the strip takes the active panel's height (inactive panels collapse to 0 and overflow,
 * clipped by the strip), for panels that scroll with their parent instead of on their own.
 */
export default function SlidingTabPanels({
  activeTab,
  tabs,
  className = '',
  panelClassName = '',
  fitActive = false,
}) {
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab)
  const safeIndex = activeIndex === -1 ? 0 : activeIndex
  const panelShare = 100 / tabs.length

  return (
    <div className={`w-full overflow-hidden ${className}`.trim()}>
      <div
        className={`flex transition-transform duration-300 ease-out motion-reduce:transition-none ${
          fitActive ? 'items-start' : 'h-full'
        }`}
        style={{
          width: `${tabs.length * 100}%`,
          transform: `translateX(-${safeIndex * panelShare}%)`,
        }}
      >
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`shrink-0 ${panelClassName}`.trim()}
            style={{
              width: `${panelShare}%`,
              ...(fitActive && tab.id !== activeTab ? { height: 0 } : null),
            }}
            aria-hidden={tab.id !== activeTab}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  )
}
