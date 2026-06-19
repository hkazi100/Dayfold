"use client"

import { useEffect, useRef, useState } from "react"

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

export function useCountUp(
  target: number,
  options?: {
    duration?: number
    startOnMount?: boolean
  },
) {
  const [value, setValue] = useState(0)
  const startTime = useRef(0)
  const rafRef = useRef(0)
  const [running, setRunning] = useState(options?.startOnMount ?? false)

  useEffect(() => {
    if (!running) return

    startTime.current = performance.now()

    const animate = (now: number) => {
      const elapsed = now - startTime.current
      const duration = options?.duration ?? 2000
      const t = Math.min(1, elapsed / duration)
      const eased = easeOutCubic(t)
      setValue(Math.floor(eased * target))

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        setValue(target)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [running, target, options?.duration])

  const start = () => setRunning(true)
  const reset = () => { setRunning(false); setValue(0) }

  return { value, start, reset }
}
