"use client"

import { useEffect, useRef, useState } from "react"
import { useLenis } from "./useLenis"

export function useParallax(options?: {
  range?: [number, number]
  outputRange?: [number, number]
  invert?: boolean
}) {
  const [value, setValue] = useState(0)
  const { lenis } = useLenis()
  const rafRef = useRef(0)
  const range = options?.range ?? [-200, 200]
  const outputRange = options?.outputRange ?? [0, 1]
  const invert = options?.invert ?? false

  useEffect(() => {
    if (!lenis) return

    const update = () => {
      const scroll = lenis.scroll
      const clamped = Math.max(range[0], Math.min(range[1], scroll))
      const normalized = (clamped - range[0]) / (range[1] - range[0])
      const mapped = outputRange[0] + normalized * (outputRange[1] - outputRange[0])
      setValue(invert ? outputRange[1] - mapped : mapped)
      rafRef.current = requestAnimationFrame(update)
    }

    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [lenis, range, outputRange, invert])

  return value
}
