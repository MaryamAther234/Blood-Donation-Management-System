import { useEffect, useRef } from 'react'

/** Writes --fill (0 to 1) on the element as it scrolls up through the window. */
export function useScrollFill() {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    let frame = 0

    const update = () => {
      frame = 0
      const box = element.getBoundingClientRect()
      const start = window.innerHeight * 0.85
      const distance = window.innerHeight * 0.4 + box.height * 0.5
      const fill = Math.max(0, Math.min(1, (start - box.top) / distance))
      element.style.setProperty('--fill', fill.toFixed(3))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return ref
}
