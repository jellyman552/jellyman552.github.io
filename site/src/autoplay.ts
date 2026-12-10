import { useEffect, useRef, useState } from 'react'

export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Steps through `n` slides every `stepMs` while the element behind `root` is on
 * screen. Starts paused for reduced-motion users; `go` jumps to a slide and stops
 * autoplay, since the visitor has taken the controls. */
export function useAutoplay<T extends HTMLElement>(n: number, stepMs: number) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(() => !reduceMotion())
  const [visible, setVisible] = useState(false)
  const root = useRef<T>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!auto || !visible) return
    const id = setTimeout(() => setI((x) => (x + 1) % n), stepMs)
    return () => clearTimeout(id)
  }, [auto, visible, i, n, stepMs])

  const go = (to: number) => {
    setAuto(false)
    setI((to + n) % n)
  }

  return { i, auto, setAuto, go, root }
}
