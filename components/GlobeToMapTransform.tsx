"use client"

import { useEffect, useRef } from "react"
import * as d3 from "d3"

interface GlobeToMapTransformProps {
  isMobile?: boolean
}

export function GlobeToMapTransform({ isMobile = false }: GlobeToMapTransformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const rotationTimerRef = useRef<d3.Timer | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const context = canvas.getContext("2d", { alpha: true })
    if (!context) return

    const vw = window.innerWidth
    const vh = window.visualViewport?.height || window.innerHeight
    const minDim = Math.min(vw, vh)

    const radius = isMobile ? minDim * 0.40 : minDim * 0.44

    // Canvas is a square just big enough to contain the globe + glow
    // Globe is always centered within this square
    const size = Math.round(radius * 2.4) // 20% padding around globe for glow
    const width  = size
    const height = size
    const cx = size / 2
    const cy = size / 2

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width  = width  * dpr
    canvas.height = height * dpr
    canvas.style.width  = `${width}px`
    canvas.style.height = `${height}px`
    context.scale(dpr, dpr)

    // Projections
    const projFront = d3.geoOrthographic().scale(radius).translate([cx, cy]).clipAngle(90)
    const projBack  = d3.geoOrthographic().scale(radius).translate([cx, cy]).clipAngle(180)
    const pathFront = d3.geoPath().projection(projFront).context(context)
    const pathBack  = d3.geoPath().projection(projBack).context(context)

    let landFeatures: any
    const rotation = [0, 0, 0]

    const render = () => {
      // Clear to fully transparent — no black box
      context.clearRect(0, 0, width, height)

      projFront.rotate(rotation)
      projBack.rotate([rotation[0] + 180, -rotation[1], rotation[2]])

      // Ambient radial glow — clipped to sphere area only
      const grad = context.createRadialGradient(cx, cy, radius * 0.5, cx, cy, radius * 1.3)
      grad.addColorStop(0,    "rgba(255,255,255,0)")
      grad.addColorStop(0.5,  "rgba(255,255,255,0.04)")
      grad.addColorStop(0.8,  "rgba(255,255,255,0.06)")
      grad.addColorStop(1,    "rgba(255,255,255,0)")
      context.save()
      context.beginPath()
      context.arc(cx, cy, radius * 1.3, 0, 2 * Math.PI)
      context.fillStyle = grad
      context.fill()
      context.restore()

      // Clip everything inside the sphere circle
      context.save()
      context.beginPath()
      context.arc(cx, cy, radius, 0, 2 * Math.PI)
      context.clip()

      if (landFeatures) {
        const graticule = d3.geoGraticule()

        // Back hemisphere — dim
        context.beginPath()
        pathBack(graticule())
        context.strokeStyle = "#ffffff"
        context.lineWidth   = 0.35
        context.globalAlpha = 0.2
        context.stroke()
        context.globalAlpha = 1

        context.beginPath()
        landFeatures.features.forEach((f: any) => pathBack(f))
        context.strokeStyle  = "#ffffff"
        context.lineWidth    = 0.75
        context.lineCap      = "round"
        context.lineJoin     = "round"
        context.globalAlpha  = 0.35
        context.stroke()
        context.globalAlpha  = 1

        // Front hemisphere — bright + glow
        context.beginPath()
        pathFront(graticule())
        context.strokeStyle = "#ffffff"
        context.lineWidth   = 0.45
        context.globalAlpha = 0.38
        context.stroke()
        context.globalAlpha = 1

        context.save()
        context.shadowColor = "rgba(255,255,255,0.9)"
        context.shadowBlur  = 14
        context.beginPath()
        landFeatures.features.forEach((f: any) => pathFront(f))
        context.strokeStyle  = "#ffffff"
        context.lineWidth    = 1.2
        context.lineCap      = "round"
        context.lineJoin     = "round"
        context.globalAlpha  = 1
        context.stroke()
        context.restore()
      }

      context.restore()

      // Sphere ring — drawn with clip to prevent glow bleeding outside sphere
      context.save()
      context.beginPath()
      context.arc(cx, cy, radius * 1.3, 0, 2 * Math.PI)
      context.clip()
      // Wide outer halo
      context.shadowColor = "rgba(255,255,255,0.4)"
      context.shadowBlur  = 60
      context.beginPath()
      context.arc(cx, cy, radius, 0, 2 * Math.PI)
      context.strokeStyle = "rgba(255,255,255,0.15)"
      context.lineWidth   = 8
      context.stroke()
      // Mid glow
      context.shadowBlur  = 28
      context.strokeStyle = "rgba(255,255,255,0.55)"
      context.lineWidth   = 3
      context.stroke()
      // Sharp inner ring
      context.shadowBlur  = 12
      context.strokeStyle = "rgba(255,255,255,0.95)"
      context.lineWidth   = 1.2
      context.stroke()
      context.restore()
    }

    const loadWorldData = async () => {
      try {
        const res = await fetch(
          "https://raw.githubusercontent.com/martynafford/natural-earth-geojson/refs/heads/master/110m/physical/ne_110m_land.json"
        )
        if (!res.ok) throw new Error("Failed")
        landFeatures = await res.json()
        render()
      } catch (err) {
        console.error("Failed to load world data:", err)
      }
    }

    let autoRotate = true
    let velocityX  = 0
    let velocityY  = 0
    let lastMoveX  = 0
    let lastMoveY  = 0
    let lastMoveTime = 0

    rotationTimerRef.current = d3.timer(() => {
      if (autoRotate) {
        rotation[0] += 0.18
        render()
      } else if (Math.abs(velocityX) > 0.005 || Math.abs(velocityY) > 0.005) {
        rotation[0] += velocityX
        rotation[1] += velocityY
        velocityX   *= 0.94
        velocityY   *= 0.94
        render()
        if (Math.abs(velocityX) < 0.005 && Math.abs(velocityY) < 0.005) {
          autoRotate = true
        }
      }
    })

    const startInteraction = (clientX: number, clientY: number) => {
      autoRotate   = false
      velocityX    = 0
      velocityY    = 0
      lastMoveX    = clientX
      lastMoveY    = clientY
      lastMoveTime = Date.now()

      const onMove = (mx: number, my: number) => {
        const now = Date.now()
        const dt  = Math.max(1, now - lastMoveTime)
        const dx  = mx - lastMoveX
        const dy  = my - lastMoveY
        velocityX    = (dx / dt) * 14
        velocityY    = -(dy / dt) * 14
        rotation[0] += dx * 0.4
        rotation[1] -= dy * 0.4
        lastMoveX    = mx
        lastMoveY    = my
        lastMoveTime = now
        render()
      }

      const onEnd = () => {
        document.removeEventListener("mousemove", onMouseMove)
        document.removeEventListener("mouseup",   onEnd)
        document.removeEventListener("touchmove", onTouchMove)
        document.removeEventListener("touchend",  onEnd)
      }

      const onMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY)
      const onTouchMove = (e: TouchEvent) => {
        e.preventDefault()
        if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY)
      }

      document.addEventListener("mousemove", onMouseMove)
      document.addEventListener("mouseup",   onEnd)
      document.addEventListener("touchmove", onTouchMove, { passive: false })
      document.addEventListener("touchend",  onEnd)
    }

    const onMouseDown  = (e: MouseEvent)  => startInteraction(e.clientX, e.clientY)
    const onTouchStart = (e: TouchEvent)  => {
      if (e.touches.length === 1) {
        e.preventDefault()
        startInteraction(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    canvas.addEventListener("mousedown",  onMouseDown)
    canvas.addEventListener("touchstart", onTouchStart, { passive: false })

    loadWorldData()

    return () => {
      if (rotationTimerRef.current) rotationTimerRef.current.stop()
      canvas.removeEventListener("mousedown",  onMouseDown)
      canvas.removeEventListener("touchstart", onTouchStart)
    }
  }, [isMobile])

  return (
    <div
      ref={wrapperRef}
      style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", background: "transparent" }}
    >
      <canvas
        ref={canvasRef}
        style={{ touchAction: "none", display: "block", cursor: "grab", pointerEvents: "auto", flexShrink: 0, background: "transparent" }}
      />
    </div>
  )
}
