import { useEffect, useRef, useState } from 'react'
import DevSidebar from './DevSidebar'

const STATUS_BAR_HEIGHT = 44
const LONG_PRESS_MS = 600
const MOVE_TOLERANCE = 10

/**
 * Opens on a three-finger tap anywhere, or a long-press on the status-bar strip.
 * Nothing is drawn until then, so the prototype stays clean for screenshots and testing.
 */
function useSettingsGesture(onOpen) {
  const onOpenRef = useRef(onOpen)
  useEffect(() => {
    onOpenRef.current = onOpen
  }, [onOpen])

  useEffect(() => {
    let timer = null
    let origin = null
    let swallowClick = false
    const cancel = () => {
      clearTimeout(timer)
      timer = null
      origin = null
    }

    // Lifting the finger after a long-press would otherwise click the sheet's backdrop and close it.
    const handleClick = (event) => {
      if (!swallowClick) return
      swallowClick = false
      event.preventDefault()
      event.stopPropagation()
    }

    const handleStart = (event) => {
      swallowClick = false
      if (event.touches.length >= 3) {
        cancel()
        event.preventDefault()
        onOpenRef.current()
        return
      }
      const touch = event.touches[0]
      if (event.touches.length !== 1 || touch.clientY > STATUS_BAR_HEIGHT) return cancel()
      origin = { x: touch.clientX, y: touch.clientY }
      timer = setTimeout(() => {
        cancel()
        swallowClick = true
        onOpenRef.current()
      }, LONG_PRESS_MS)
    }
    const handleMove = (event) => {
      if (!origin) return
      const touch = event.touches[0]
      if (Math.hypot(touch.clientX - origin.x, touch.clientY - origin.y) > MOVE_TOLERANCE) cancel()
    }

    window.addEventListener('touchstart', handleStart, { capture: true, passive: false })
    window.addEventListener('touchmove', handleMove, { capture: true, passive: true })
    window.addEventListener('touchend', cancel, { capture: true })
    window.addEventListener('touchcancel', cancel, { capture: true })
    window.addEventListener('click', handleClick, { capture: true })
    return () => {
      cancel()
      window.removeEventListener('click', handleClick, { capture: true })
      window.removeEventListener('touchstart', handleStart, { capture: true })
      window.removeEventListener('touchmove', handleMove, { capture: true })
      window.removeEventListener('touchend', cancel, { capture: true })
      window.removeEventListener('touchcancel', cancel, { capture: true })
    }
  }, [])
}

/** Prototype settings for the mobile layout, where the desktop sidebar isn't shown. */
export default function MobileSettingsSheet(sidebarProps) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  useSettingsGesture(() => setOpen(true))

  useEffect(() => {
    if (!open) return undefined
    const frame = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(frame)
  }, [open])

  const close = () => {
    setShown(false)
    setTimeout(() => setOpen(false), 250)
  }

  if (!open) return null

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
      <div
        onClick={close}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.4)',
          opacity: shown ? 1 : 0,
          transition: 'opacity 250ms ease',
        }}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label="Prototype settings"
        style={{
          position: 'absolute',
          insetInline: 0,
          bottom: 0,
          height: '85dvh',
          borderRadius: '20px 20px 0 0',
          overflow: 'hidden',
          boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.2)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          background: 'var(--color-layer-floor-0-grouped)',
          transform: shown ? 'none' : 'translateY(100%)',
          transition: 'transform 250ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <DevSidebar {...sidebarProps} onClose={close} sheet />
      </div>
    </div>
  )
}
