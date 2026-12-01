import { useEffect, useRef } from 'react'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * Loops a transparent PNG sequence on a canvas. Frames are preloaded and decoded first so playback
 * never waits on the network; with reduced motion only the first frame is drawn.
 */
export default function FrameSequence({ frames, fps = 24, size, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    let raf = 0
    let cancelled = false

    const images = frames.map((src) => {
      const image = new Image()
      image.src = src
      return image
    })
    const draw = (image) => {
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }

    images[0].decode().then(() => !cancelled && draw(images[0]), () => {})

    Promise.all(images.map((image) => image.decode())).then(
      () => {
        if (cancelled || window.matchMedia(REDUCED_MOTION).matches) return
        const start = performance.now()
        let shown = -1
        const tick = (now) => {
          const index = Math.floor(((now - start) / 1000) * fps) % images.length
          if (index !== shown) {
            draw(images[index])
            shown = index
          }
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      () => {},
    )

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [frames, fps])

  return (
    <canvas
      ref={canvasRef}
      width={size * 3}
      height={size * 3}
      className={`pointer-events-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}
