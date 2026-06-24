"use client"
import { useEffect, useRef } from "react"

interface EntropyProps {
  className?: string
  size?: number
  width?: number
  height?: number
  scene?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}

export function Entropy({
  className = "",
  size = 400,
  width,
  height,
  scene = 1,
}: EntropyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const w = width ?? size
  const h = height ?? size
  const sceneRef = useRef(scene)
  sceneRef.current = scene

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.scale(dpr, dpr)

    const particleColor = "#ffffff"

    class Particle {
      x: number
      y: number
      size: number
      order: boolean
      velocity: { x: number; y: number }
      originalX: number
      originalY: number
      influence: number
      neighbors: Particle[]

      constructor(x: number, y: number, order: boolean) {
        this.x = x
        this.y = y
        this.originalX = x
        this.originalY = y
        this.size = 2
        this.order = order
        this.velocity = {
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2,
        }
        this.influence = 0
        this.neighbors = []
      }

      update(
        currentScene: number,
        isSpecial: boolean,
        blend: number,
        prevScene: number,
      ) {
        const b = Math.min(blend, 1)

        // Scene 4: freeze — blend from old behavior to frozen
        const freezeAmount =
          currentScene === 4
            ? b
            : prevScene === 4
              ? 1 - b
              : 0

        // Scene 5: restore lerp — blend from old to restore
        const restoreAmount =
          currentScene === 5
            ? b * 0.05
            : prevScene === 5
              ? (1 - b) * 0.05
              : 0

        // Scene 2: center pull — blend from old to pull
        const centerPull =
          currentScene === 2
            ? b * 0.0015
            : prevScene === 2
              ? (1 - b) * 0.0015
              : 0

        // Scene 3: chaos — blend from old to chaos
        const chaosAmount =
          currentScene === 3
            ? 1 + b * 0.2
            : prevScene === 3
              ? 1 + (1 - b) * 0.2
              : 1

        // Scene 1: breathing (slow) — blend from old to slow
        const breathingAmount =
          currentScene === 1
            ? 1 - b * 0.7
            : prevScene === 1
              ? 1 - (1 - b) * 0.7
              : 1

        // Scene 4: nearly frozen
        if (freezeAmount > 0.5 && !isSpecial) {
          this.velocity.x *= 0.96
          this.velocity.y *= 0.96
          this.x += this.velocity.x * (1 - freezeAmount)
          this.y += this.velocity.y * (1 - freezeAmount)
          return
        }

        // Scene 4: special particle drifts
        if (freezeAmount > 0.5 && isSpecial) {
          this.velocity.x += (Math.random() - 0.5) * 0.04
          this.velocity.y += (Math.random() - 0.5) * 0.04
          this.velocity.x *= 0.95
          this.velocity.y *= 0.95
          this.x += this.velocity.x
          this.y += this.velocity.y
          return
        }

        // Scene 5: restore to grid
        if (restoreAmount > 0.001) {
          const restoreDx = this.originalX - this.x
          const restoreDy = this.originalY - this.y
          this.x += restoreDx * restoreAmount
          this.y += restoreDy * restoreAmount
          return
        }

        // Scene 8: resolution — all particles lerp to grid
        const resolveAmount = currentScene === 8 ? 0.03 : 0
        if (resolveAmount > 0) {
          const dx = this.originalX - this.x
          const dy = this.originalY - this.y
          this.x += dx * resolveAmount
          this.y += dy * resolveAmount
          this.velocity.x *= 0.95
          this.velocity.y *= 0.95
          return
        }

        if (this.order) {
          const dx = this.originalX - this.x
          const dy = this.originalY - this.y

          const chaosInfluence = { x: 0, y: 0 }
          this.neighbors.forEach((neighbor) => {
            if (!neighbor.order) {
              const distance = Math.hypot(
                this.x - neighbor.x,
                this.y - neighbor.y,
              )
              const strength = Math.max(0, 1 - distance / 100)
              chaosInfluence.x += neighbor.velocity.x * strength
              chaosInfluence.y += neighbor.velocity.y * strength
              this.influence = Math.max(this.influence, strength)
            }
          })

          this.x += dx * 0.03 * (1 - this.influence) + chaosInfluence.x * this.influence
          this.y += dy * 0.03 * (1 - this.influence) + chaosInfluence.y * this.influence

          this.influence *= 0.98

          if (centerPull > 0.0001) {
            this.x += (w / 2 - this.x) * centerPull
            this.y += (h / 2 - this.y) * centerPull
          }
        } else {
          const randomForce = 0.35 * chaosAmount * breathingAmount
          this.velocity.x += (Math.random() - 0.5) * randomForce
          this.velocity.y += (Math.random() - 0.5) * randomForce
          this.velocity.x *= 0.95
          this.velocity.y *= 0.95
          this.x += this.velocity.x
          this.y += this.velocity.y

          if (this.x < w / 2 || this.x > w) this.velocity.x *= -1
          if (this.y < 0 || this.y > h) this.velocity.y *= -1
          this.x = Math.max(w / 2, Math.min(w, this.x))
          this.y = Math.max(0, Math.min(h, this.y))
        }
      }

      draw(ctx: CanvasRenderingContext2D, currentScene: number, blend: number, prevScene: number) {
        const b = Math.min(blend, 1)

        let alpha = this.order ? 0.8 - this.influence * 0.5 : 0.8

        // Blend alpha between prev and current scene
        let prevAlpha = alpha
        let currAlpha = alpha

        if (prevScene === 1) prevAlpha *= 0.5
        if (currentScene === 1) currAlpha *= 0.5
        if (prevScene === 4) prevAlpha = 0.6
        if (currentScene === 4) currAlpha = 0.6

        alpha = prevAlpha + (currAlpha - prevAlpha) * b

        // Scene 8: center path brightening
        if (currentScene === 8) {
          const distFromCenter = Math.abs(this.x - w / 2)
          if (distFromCenter < 20) {
            alpha *= 1.5
          }
        }

        ctx.fillStyle = `${particleColor}${Math.round(alpha * 255)
          .toString(16)
          .padStart(2, "0")}`
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const particles: Particle[] = []
    const gridSize = 25
    const spacingX = w / gridSize
    const spacingY = h / gridSize

    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = spacingX * i + spacingX / 2
        const y = spacingY * j + spacingY / 2
        const order = x < w / 2
        particles.push(new Particle(x, y, order))
      }
    }

    function updateNeighbors() {
      particles.forEach((particle) => {
        particle.neighbors = particles.filter((other) => {
          if (other === particle) return false
          const distance = Math.hypot(particle.x - other.x, particle.y - other.y)
          return distance < 100
        })
      })
    }

    let time = 0
    let animationId: number
    let previousScene = sceneRef.current
    let previousConnDist = 50
    let blend = 1

    function animate() {
      const currentScene = sceneRef.current

      // Detect scene change — start blend, keep previousScene as the OLD scene
      if (currentScene !== previousScene && blend >= 1) {
        blend = 0
      }

      // Advance blend (0→1 over ~125 frames ≈ 2s at 60fps)
      if (blend < 1) {
        blend = Math.min(blend + 0.008, 1)
      }

      // After blend completes, sync previousScene to current
      if (blend >= 1 && previousScene !== currentScene) {
        previousScene = currentScene
      }

      ctx.clearRect(0, 0, w, h)

      if (time % 30 === 0) {
        updateNeighbors()
      }

      // Blend connection distance
      const targetConnDist = currentScene === 3 ? 70 : currentScene === 8 ? 70 : 50
      const connDist = previousConnDist + (targetConnDist - previousConnDist) * Math.min(blend, 1)

      particles.forEach((particle, index) => {
        particle.update(currentScene, index === 0, blend, previousScene)
        particle.draw(ctx, currentScene, blend, previousScene)

        particle.neighbors.forEach((neighbor) => {
          const distance = Math.hypot(
            particle.x - neighbor.x,
            particle.y - neighbor.y,
          )
          if (distance < connDist) {
            const prevLineAlpha = previousScene === 3 ? 0.25 : 0.15
            const currLineAlpha = currentScene === 3 ? 0.25 : currentScene === 8 ? 0.4 : 0.15
            const lineAlphaBase = prevLineAlpha + (currLineAlpha - prevLineAlpha) * Math.min(blend, 1)
            const lineAlpha = lineAlphaBase * (1 - distance / connDist)
            ctx.strokeStyle = `${particleColor}${Math.round(lineAlpha * 255)
              .toString(16)
              .padStart(2, "0")}`
            ctx.beginPath()
            ctx.moveTo(particle.x, particle.y)
            ctx.lineTo(neighbor.x, neighbor.y)
            ctx.stroke()
          }
        })
      })

      // Center divider line — continuous alpha blend
      const dividerAlpha = previousScene === 4 && currentScene !== 4
        ? 0.3 * blend
        : currentScene === 4
          ? 0.3 * (1 - blend)
          : currentScene === 8
            ? 0.6
            : 0.3
      ctx.strokeStyle = `${particleColor}${Math.round(dividerAlpha * 255)
        .toString(16)
        .padStart(2, "0")}`
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(w / 2, 0)
      ctx.lineTo(w / 2, h)
      ctx.stroke()

      // Store connection dist for next frame's blend
      if (blend >= 1) {
        previousConnDist = targetConnDist
      }

      time++
      animationId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [w, h])

  return (
    <div
      className={`relative ${className}`}
      style={{ width: w, height: h }}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  )
}
