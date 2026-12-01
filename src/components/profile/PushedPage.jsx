import { useEffect, useState } from 'react'

/** Duration the parent waits before unmounting a page marked `leaving`. */
export const PUSHED_PAGE_EXIT_MS = 280

/** Full-screen layer that slides in from the inline end and back out when `leaving` flips on. */
export default function PushedPage({ leaving = false, children }) {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    let inner
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setEntered(true))
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [])

  const shown = entered && !leaving

  return (
    <div
      className={`absolute inset-0 z-10 overflow-hidden bg-layer-floor-1 transition-transform motion-reduce:transition-none ${
        shown ? 'translate-x-0' : 'translate-x-full rtl:-translate-x-full'
      }`}
      style={{
        transitionDuration: leaving ? `${PUSHED_PAGE_EXIT_MS}ms` : '340ms',
        transitionTimingFunction: leaving ? 'cubic-bezier(0.4,0,1,1)' : 'cubic-bezier(0.2,0,0,1)',
      }}
    >
      {children}
    </div>
  )
}
