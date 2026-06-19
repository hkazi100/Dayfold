"use client"

import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from "react"
import Lenis from "lenis"

interface LenisContextValue {
  lenis: Lenis | null
  progress: number
  velocity: number
  isScrolling: boolean
  enableScroll: () => void
}

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  progress: 0,
  velocity: 0,
  isScrolling: false,
  enableScroll: () => {},
})

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const rafId = useRef<number>(0)
  const [progress, setProgress] = useState(0)
  const [velocity, setVelocity] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1 - Math.pow(1 - t, 3)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    })

    lenisRef.current = lenis

    const onScroll = (e: any) => {
      setProgress(e.progress)
      setVelocity(e.velocity)
      setIsScrolling(Math.abs(e.velocity) > 0.5)
    }

    lenis.on("scroll", onScroll)

    const onFrame = (time: number) => {
      lenis.raf(time)
      rafId.current = requestAnimationFrame(onFrame)
    }
    rafId.current = requestAnimationFrame(onFrame)

    return () => {
      cancelAnimationFrame(rafId.current)
      lenis.off("scroll", onScroll)
      lenis.destroy()
    }
  }, [])

  const enableScroll = useCallback(() => {
    document.documentElement.style.overflow = "auto"
    document.documentElement.style.height = "auto"
    document.body.style.overflow = "auto"
    document.body.style.height = "auto"
    document.body.style.cursor = "auto"
    if (lenisRef.current) {
      lenisRef.current.resize()
    }
  }, [])

  return (
    <LenisContext.Provider value={{ lenis: lenisRef.current, progress, velocity, isScrolling, enableScroll }}>
      {children}
    </LenisContext.Provider>
  )
}

export function useLenis() {
  return useContext(LenisContext)
}
