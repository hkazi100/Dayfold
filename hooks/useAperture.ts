"use client"

import { useEffect, useRef, useState } from "react"

type Phase = "idle" | "closing" | "closed" | "opening" | "open"

export function useAperture(options?: { closeDuration?: number; openDuration?: number }) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [clipPath, setClipPath] = useState("circle(150%)")
  const startTime = useRef(0)
  const rafRef = useRef(0)

  const closeDur = options?.closeDuration ?? 1800
  const openDur = options?.openDuration ?? 1200

  const close = () => setPhase("closing")
  const open = () => setPhase("opening")

  useEffect(() => {
    if (phase !== "closing" && phase !== "opening") return

    startTime.current = performance.now()
    const isClosing = phase === "closing"
    const duration = isClosing ? closeDur : openDur

    const animate = (now: number) => {
      const elapsed = now - startTime.current
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)

      if (isClosing) {
        const radius = 150 - eased * 150
        setClipPath(`circle(${radius}%)`)
      } else {
        const radius = eased * 150
        setClipPath(`circle(${radius}%)`)
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        setPhase(isClosing ? "closed" : "open")
        setClipPath(isClosing ? "circle(0%)" : "circle(150%)")
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase, closeDur, openDur])

  return { phase, clipPath, close, open }
}
