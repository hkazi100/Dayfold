"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import dynamic from "next/dynamic"
import { useLenis } from "@/hooks/useLenis"
import ScrollCanvas from "@/components/scroll-journey/ScrollCanvas"
import QuestionSection from "@/components/sections/QuestionSection"
import CounterSection from "@/components/sections/CounterSection"
import PriceSection from "@/components/sections/PriceSection"
import SpreadSection from "@/components/sections/SpreadSection"
import CtaSection from "@/components/sections/CtaSection"
import Footer from "@/components/sections/Footer"

const GlobeScene = dynamic(() => import("@/components/GlobeScene"), { ssr: false })

type Phase = "idle" | "textExit" | "globeZoom" | "blackFade" | "done"

export default function Page() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [isMobile, setIsMobile] = useState(false)
  const [mounted, setMounted] = useState(false)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const lastTap = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const { enableScroll } = useLenis()
  const isDone = phase === "done"

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    setMounted(true)
    document.body.style.cursor = "none"
    return () => { document.body.style.cursor = "" }
  }, [])

  useEffect(() => {
    if (isDone) enableScroll()
  }, [isDone, enableScroll])

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const springX = useSpring(cursorX, { damping: 10, stiffness: 500 })
  const springY = useSpring(cursorY, { damping: 10, stiffness: 500 })

  useEffect(() => {
    const move = (e: MouseEvent) => { cursorX.set(e.clientX); cursorY.set(e.clientY) }
    window.addEventListener("mousemove", move)
    return () => window.removeEventListener("mousemove", move)
  }, [cursorX, cursorY])

  const handleDoubleTap = useCallback(() => {
    if (phaseRef.current !== "idle") return
    setPhase("textExit")
    timers.current = [
      setTimeout(() => { if (phaseRef.current === "textExit") setPhase("globeZoom") }, 800),
      setTimeout(() => { if (phaseRef.current === "globeZoom") setPhase("blackFade") }, 2200),
      setTimeout(() => { if (phaseRef.current === "blackFade") setPhase("done") }, 3500),
    ]
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      if (e.type === "dblclick") { handleDoubleTap(); return }
      const now = Date.now()
      if (now - lastTap.current < 300) {
        e.preventDefault()
        handleDoubleTap()
        lastTap.current = 0
        return
      }
      lastTap.current = now
    }
    document.addEventListener("dblclick", handler)
    document.addEventListener("touchend", handler, { passive: false })
    return () => {
      document.removeEventListener("dblclick", handler)
      document.removeEventListener("touchend", handler)
      timers.current.forEach(clearTimeout)
    }
  }, [handleDoubleTap])

  const isActive      = phase !== "idle"
  const isGlobeZooming = phase === "globeZoom" || phase === "blackFade" || phase === "done"
  const isBlack       = phase === "blackFade"

  return (
    <>
      {/* Background — glossy deep black with subtle radial */}
      <div className="fixed inset-0" style={{ 
        zIndex: 0,
        background: "radial-gradient(ellipse at 50% 40%, #111111 0%, #000000 70%)"
      }} />

      {/* Globe — zIndex 5 */}
      {mounted && <GlobeScene zoomed={isGlobeZooming} isMobile={isMobile} />}

      {/* Custom cursor - desktop only */}
      {!isMobile && !isDone && (
        <motion.div
          className="fixed top-0 left-0 z-[100] pointer-events-none rounded-full bg-white"
          style={{ width: 7, height: 7, x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
        />
      )}

      {/* DAYFOLD text — zIndex 10 */}
      <motion.div
        className="fixed inset-0 flex items-center justify-center pointer-events-none select-none"
        style={{ zIndex: 10, paddingLeft: isMobile ? "0" : "4vw" }}
        initial={{ opacity: 0, y: 28, filter: "blur(16px)" }}
        animate={
          !mounted
            ? { opacity: 0, y: 28, filter: "blur(16px)" }
            : isActive
            ? { opacity: 0, y: -28, filter: "blur(8px)" }
            : { opacity: 1, y: 0, filter: "blur(0px)" }
        }
        transition={
          isActive
            ? { duration: 1.0, ease: [0.16, 1, 0.3, 1] }
            : { duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.6 }
        }
      >
        <h1
          style={{
            fontFamily: 'var(--font-cormorant), "Cormorant Garamond", "Times New Roman", serif',
            fontSize: isMobile ? "clamp(1.8rem, 7.5vw, 3rem)" : "clamp(5rem, 13vw, 15rem)",
            fontWeight: 600,
            fontStyle: "normal",
            letterSpacing: isMobile ? "0.02em" : "0.06em",
            color: "#ffffff",
            textShadow: "0 0 120px rgba(255,255,255,0.18), 0 0 40px rgba(255,255,255,0.08)",
            lineHeight: 1,
            padding: "0",
            whiteSpace: "nowrap",
            textAlign: "center",
          }}
        >
          DAYFOLD<span style={{
            display: "inline-block",
            width: isMobile ? "0.09em" : "0.11em",
            height: isMobile ? "0.09em" : "0.11em",
            backgroundColor: "#ffffff",
            marginLeft: isMobile ? "0.04em" : "0.06em",
            marginBottom: isMobile ? "-0.18em" : "-0.26em",
            verticalAlign: "middle",
            boxShadow: "0 0 20px rgba(255,255,255,0.6)",
          }} />
        </h1>
      </motion.div>

      {/* Black fade overlay */}
      <motion.div
        className="fixed inset-0 z-[200] pointer-events-none"
        style={{ backgroundColor: "#000000" }}
        initial={{ opacity: 0 }}
        animate={isBlack ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Post-animation content */}
      {isDone && (
        <>
          <ScrollCanvas />
          <div className="relative z-[310]" style={{ cursor: "auto" }}>
            <QuestionSection />
            <CounterSection />
            <PriceSection />
            <SpreadSection />
            <CtaSection />
            <Footer />
          </div>
        </>
      )}
    </>
  )
}
