"use client"

import { useEffect } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { GlobeToMapTransform } from "@/components/GlobeToMapTransform"
import { ErrorBoundary } from "@/components/error-boundary"

interface GlobeSceneProps {
  zoomed: boolean
  isMobile: boolean
}

export default function GlobeScene({ zoomed, isMobile }: GlobeSceneProps) {
  const scale = useMotionValue(0.75)
  const opacity = useMotionValue(0)

  // Entry animation on mount
  useEffect(() => {
    const t1 = setTimeout(() => {
      opacity.set(1)
      scale.set(1)
    }, 100)
    return () => clearTimeout(t1)
  }, [])

  // Zoom on double-tap
  useEffect(() => {
    if (zoomed) {
      scale.set(2.4)
      opacity.set(0)
    } else {
      // Don't reset if just mounted
    }
  }, [zoomed])

  const springScale   = useSpring(scale,   { damping: 22, stiffness: 55 })
  const springOpacity = useSpring(opacity, { damping: 22, stiffness: 55 })

  return (
    <div
      className="fixed inset-0 pointer-events-none flex items-center justify-center"
      style={{ zIndex: 5 }}
    >
      <motion.div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: springScale,
          opacity: springOpacity,
          willChange: "transform, opacity",
        }}
      >
        <ErrorBoundary fallback={<div className="w-full h-full" />}>
          <GlobeToMapTransform isMobile={isMobile} />
        </ErrorBoundary>
      </motion.div>
    </div>
  )
}
