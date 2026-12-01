/** Two blurred ellipses stacked behind the header, tinted with the tier colour; the SVG includes its blur bleed. */
export default function HeaderGradient({ color, tops = [-375, -294] }) {
  return tops.map((top) => (
    <div
      key={top}
      className="pointer-events-none absolute left-[calc(50%+4.5px)] h-[458px] w-[628px] -translate-x-1/2"
      style={{ top }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 756 586"
        className="absolute inset-[-13.97%_-10.19%] block h-[127.94%] w-[120.38%] max-w-none"
        aria-hidden="true"
      >
        <defs>
          <filter
            id={`header-gradient-blur-${top}`}
            x="0"
            y="0"
            width="756"
            height="586"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="32" />
          </filter>
        </defs>
        <ellipse
          cx="378"
          cy="293"
          rx="314"
          ry="229"
          fill={color}
          filter={`url(#header-gradient-blur-${top})`}
          className="transition-[fill] duration-500"
        />
      </svg>
    </div>
  ))
}
