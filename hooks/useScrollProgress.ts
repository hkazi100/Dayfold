"use client"

import { useEffect, useState, useRef, type RefObject } from "react"
import { useLenis } from "./useLenis"

export function useScrollProgress(ref: RefObject<HTMLElement | null>, options?: { offset?: number }) {
  const [progress, setProgress] = useState(0)
  const { lenis } = useLenis()
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!lenis) return

    const update = () => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      const sectionHeight = ref.current.offsetHeight
      const viewportHeight = window.innerHeight
      const offset = options?.offset ?? 0

      const scrollable = sectionHeight + viewportHeight
      const scrolled = -rect.top + offset
      const p = Math.max(0, Math.min(1, scrolled / scrollable))
      setProgress(p)
      rafRef.current = requestAnimationFrame(update)
    }

    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [lenis, ref, options?.offset])

  return progress
}
