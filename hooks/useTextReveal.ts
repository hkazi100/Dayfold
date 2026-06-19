"use client"

import { useMemo } from "react"

export function useTextReveal(text: string, progress: number, options?: { startThreshold?: number; endThreshold?: number }) {
  const start = options?.startThreshold ?? 0
  const end = options?.endThreshold ?? 1

  const words = useMemo(() => text.split(" "), [text])

  const localProgress = Math.max(0, Math.min(1, (progress - start) / (end - start)))

  const visibleCount = Math.floor(localProgress * words.length)

  return words.map((word, i) => ({
    word,
    visible: i < visibleCount,
    opacity: i < visibleCount ? 1 : 0,
  }))
}
