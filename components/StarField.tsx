"use client"

import { useEffect, useRef } from "react"

export function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = window.innerWidth
    const H = window.innerHeight

    canvas.width  = W * dpr
    canvas.height = H * dpr
    canvas.style.width  = `${W}px`
    canvas.style.height = `${H}px`
    ctx.scale(dpr, dpr)

    // Generate stars — sparse, varied sizes, premium feel
    const COUNT = Math.floor((W * H) / 6000) // density based on viewport
    const stars = Array.from({ length: COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 0.8 + 0.1,          // 0.1–0.9px
      a: Math.random() * 0.5 + 0.1,           // 0.1–0.6 opacity
      drift: (Math.random() - 0.5) * 0.012,   // very slow horizontal drift
      twinkle: Math.random() * Math.PI * 2,   // phase offset
      twinkleSpeed: Math.random() * 0.008 + 0.002,
    }))

    // A handful of slightly brighter accent stars
    const accents = Array.from({ length: Math.floor(COUNT * 0.08) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.6,
      a: Math.random() * 0.3 + 0.15,
      drift: (Math.random() - 0.5) * 0.006,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.005 + 0.001,
    }))

    let frame = 0
    let rafId: number

    const render = () => {
      ctx.clearRect(0, 0, W, H)

      const allStars = [...stars, ...accents]
      allStars.forEach(s => {
        s.x += s.drift
        s.twinkle += s.twinkleSpeed
        if (s.x < 0) s.x = W
        if (s.x > W) s.x = 0

        const twinkled = s.a * (0.7 + 0.3 * Math.sin(s.twinkle))
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${twinkled.toFixed(3)})`
        ctx.fill()
      })

      frame++
      rafId = requestAnimationFrame(render)
    }

    render()

    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100dvh",
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
  )
}
