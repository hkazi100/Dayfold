"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"

// ─── useResponsiveCamera ────────────────────────────────────────────────────
export function useResponsiveCamera() {
  const [config, setConfig] = useState(() => getConfig(
    typeof window !== "undefined" ? window.innerWidth : 1280
  ))

  useEffect(() => {
    const handler = () => setConfig(getConfig(window.innerWidth))
    window.addEventListener("resize", handler)
    return () => window.removeEventListener("resize", handler)
  }, [])

  return config
}

function getConfig(w: number) {
  if (w < 768)  return { position: [0, 0, 15] as [number,number,number], nodeScale: 0.7,  autoRotate: false }
  if (w < 1024) return { position: [0, 0, 12] as [number,number,number], nodeScale: 0.85, autoRotate: false }
  return              { position: [0, 0, 10] as [number,number,number], nodeScale: 1.0,  autoRotate: true  }
}

// ─── useNodeInteraction ─────────────────────────────────────────────────────
export function useNodeInteraction(onSelect?: (id: string) => void) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const handlePointerOver = useCallback((id: string) => {
    setHovered(id)
    document.body.style.cursor = "pointer"
  }, [])

  const handlePointerOut = useCallback(() => {
    setHovered(null)
    document.body.style.cursor = "auto"
  }, [])

  const handleClick = useCallback((id: string, data?: Record<string, unknown>) => {
    setSelected(id)
    onSelect?.(id)
  }, [onSelect])

  return { hovered, selected, handlePointerOver, handlePointerOut, handleClick }
}

// ─── useWorkflowAnimation ───────────────────────────────────────────────────
export function useWorkflowAnimation(count: number) {
  const [visible, setVisible] = useState<boolean[]>(Array(count).fill(false))

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let i = 0; i < count; i++) {
      timers.push(setTimeout(() => {
        setVisible(prev => {
          const next = [...prev]
          next[i] = true
          return next
        })
      }, i * 100))
    }
    return () => timers.forEach(clearTimeout)
  }, [count])

  return visible
}
