import { useEffect, useRef } from 'react'

const STIFFNESS = 42
const DAMPING = 1.7
const MAX_SWING = 16

function prefersStill() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Hangs an element like a pendulum. Moving the pointer across it pushes it,
 * and so does every change of `kickKey`. The angle is written to --swing.
 */
export function useSwing(kickKey) {
  const ref = useRef(null)
  const pushRef = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element || prefersStill()) return undefined

    let angle = 0
    let velocity = 0
    let frame = 0
    let last = 0

    const step = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      velocity += (-STIFFNESS * angle - DAMPING * velocity) * dt
      angle = Math.max(-MAX_SWING, Math.min(MAX_SWING, angle + velocity * dt))
      const settled = Math.abs(angle) < 0.04 && Math.abs(velocity) < 0.1
      element.style.setProperty('--swing', `${settled ? 0 : angle.toFixed(3)}deg`)
      frame = settled ? 0 : requestAnimationFrame(step)
    }

    const push = (amount) => {
      velocity = Math.max(-95, Math.min(95, velocity + amount))
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(step)
      }
    }
    pushRef.current = push

    const onMove = (event) => push(-event.movementX * 0.9)
    const onDown = () => push(angle > 0 ? -60 : 60)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerdown', onDown)

    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerdown', onDown)
      pushRef.current = null
    }
  }, [])

  useEffect(() => {
    pushRef.current?.(38)
  }, [kickKey])

  return ref
}
