"use client"

import { motion, useReducedMotion, AnimatePresence } from "motion/react"
import { useEffect, useState, useRef } from "react"
import { Entropy } from "./entropy"
import { NeuralNoise } from "./neural-noise"
import { useLenis } from "@/hooks/useLenis"

const SCENE_DURATIONS = [4000, 5000, 4500, 4500, 5000, 5500, 6000, 12000, 2000, 2200] as const

const enterEase = { duration: 1.0, ease: [0.25, 0.1, 0.25, 1] as const }
const exitEase = { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] as const }

interface DayfoldRevealProps {
  onReady?: () => void
  onComplete?: () => void
}

export function DayfoldReveal({ onReady, onComplete }: DayfoldRevealProps) {
  const shouldReduceMotion = useReducedMotion()
  const [scene, setScene] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const { enableScroll } = useLenis()

  useEffect(() => {
    const t = timers.current
    const cumulative: number[] = [0]
    for (let i = 0; i < SCENE_DURATIONS.length; i++) {
      cumulative.push(cumulative[i] + SCENE_DURATIONS[i])
    }
    for (let i = 0; i < SCENE_DURATIONS.length; i++) {
      t.push(
        setTimeout(() => setScene(i as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9), cumulative[i]),
      )
    }
    return () => t.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (scene === 7) {
      enableScroll()
      onReady?.()
    }
    if (scene === 9) {
      const zoomTimer = setTimeout(() => {
        onComplete?.()
      }, 2200)
      return () => clearTimeout(zoomTimer)
    }
  }, [scene, enableScroll, onReady, onComplete])

  const narrativeStyle = {
    fontFamily: "var(--font-cormorant), 'Cormorant Garamond', Georgia, serif",
    color: "rgba(255,255,255,0.95)",
    textAlign: "center" as const,
    maxWidth: "600px",
    margin: "0 auto",
    textShadow: "0 0 40px rgba(0,0,0,0.8), 0 0 80px rgba(0,0,0,0.4)",
  }

  const heroStyle = {
    fontFamily: "var(--font-cormorant), 'Cormorant Garamond', Georgia, serif",
    color: "rgba(255,255,255,1)",
    textAlign: "center" as const,
    maxWidth: "600px",
    margin: "0 auto",
    textShadow: "0 0 60px rgba(255,255,255,0.15), 0 0 120px rgba(255,255,255,0.05), 0 4px 20px rgba(0,0,0,0.6)",
  }

  return (
    <motion.div
      className="fixed inset-0 z-[210]"
      style={{ overflow: "hidden", willChange: "transform", transformOrigin: "58% 50%" }}
      initial={{ opacity: 0, scale: 1 }}
      animate={
        scene === 9
          ? { opacity: 1, scale: shouldReduceMotion ? 1 : 5 }
          : { opacity: 1, scale: 1 }
      }
      transition={
        scene === 9
          ? shouldReduceMotion
            ? { duration: 0 }
            : { duration: 2.2, ease: [0.16, 1, 0.3, 1] }
          : { duration: 1.0, ease: [0.25, 0.1, 0.25, 1] }
      }
    >
      {/* NeuralNoise — full screen, behind everything */}
      <NeuralNoise scene={scene} />

      {/* Entropy canvas — scene-aware particles */}
      <div className="absolute inset-0 flex items-center justify-center z-[208]">
        <Entropy
          width={
            typeof window !== "undefined"
              ? Math.min(window.innerWidth * 0.55, 550)
              : 550
          }
          height={
            typeof window !== "undefined"
              ? Math.min(window.innerHeight * 0.75, 650)
              : 650
          }
          scene={scene}
        />
      </div>

      {/* Text overlay — smooth fade transitions */}
      <div className="relative z-[210] flex items-center justify-center w-full h-full px-8">
        <AnimatePresence mode="wait">
          {/* Scene 0: WHY DAYFOLD EXISTS — letter-by-letter reveal */}
          {scene === 0 && (
            <motion.div
              key="scene0"
              className="flex flex-col items-center gap-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
            >
              <div style={{ display: "flex", gap: "0.02em" }}>
                {"Why Dayfold Exists".split("").map((char, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.1 }
                        : { duration: 0.5, delay: i * 0.04, ease: [0.25, 0.1, 0.25, 1] }
                    }
                    style={{
                      fontFamily: "var(--font-cormorant), 'Cormorant Garamond', Georgia, serif",
                      fontSize: "clamp(2.2rem, 4.5vw, 4rem)",
                      fontWeight: 600,
                      letterSpacing: "0.02em",
                      color: "rgba(255,255,255,0.9)",
                      display: "inline-block",
                    }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Scene 1 */}
          {scene === 1 && (
            <motion.div
              key="scene1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
              style={{
                ...narrativeStyle,
                fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                fontWeight: 400,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;As businesses grow, so do the systems behind them.&rdquo;
            </motion.div>
          )}

          {/* Scene 2 */}
          {scene === 2 && (
            <motion.div
              key="scene2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
              style={{
                ...narrativeStyle,
                fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                fontWeight: 400,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;Information moves through more places.&rdquo;
            </motion.div>
          )}

          {/* Scene 3 */}
          {scene === 3 && (
            <motion.div
              key="scene3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
              style={{
                ...narrativeStyle,
                fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                fontWeight: 400,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;Decisions involve more context.&rdquo;
            </motion.div>
          )}

          {/* Scene 4 */}
          {scene === 4 && (
            <motion.div
              key="scene4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
              style={{
                ...narrativeStyle,
                fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                fontWeight: 400,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;Processes become increasingly connected.&rdquo;
            </motion.div>
          )}

          {/* Scene 5 */}
          {scene === 5 && (
            <motion.div
              key="scene5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={shouldReduceMotion ? exitEase : enterEase}
              style={{
                ...narrativeStyle,
                fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                fontWeight: 400,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;What begins as structure gradually becomes complexity.&rdquo;
            </motion.div>
          )}

          {/* Scene 6: Two lines */}
          {scene === 6 && (
            <motion.div
              key="scene6"
              className="flex flex-col items-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={shouldReduceMotion ? { duration: 0.5 } : enterEase}
                style={{
                  ...narrativeStyle,
                  fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                  fontWeight: 400,
                  lineHeight: 1.5,
                  letterSpacing: "0.01em",
                }}
              >
                &ldquo;The challenge is no longer creating the work.&rdquo;
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.5, delay: 0.3 }
                    : { ...enterEase, delay: 0.6 }
                }
                style={{
                  ...narrativeStyle,
                  fontSize: "clamp(1.8rem, 3.2vw, 2.8rem)",
                  fontWeight: 400,
                  lineHeight: 1.5,
                  letterSpacing: "0.01em",
                }}
              >
                &ldquo;It&rsquo;s coordinating everything around it.&rdquo;
              </motion.div>
            </motion.div>
          )}

          {/* Scene 7: DAYFOLD + tagline */}
          {scene === 7 && (
            <motion.div
              key="scene7"
              className="flex flex-col items-center gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={shouldReduceMotion ? { duration: 0.8 } : enterEase}
                style={{
                  ...heroStyle,
                  fontSize: "clamp(3.5rem, 6vw, 6rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                }}
              >
                DAYFOLD
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.5, delay: 0.3 }
                    : { ...enterEase, delay: 0.5 }
                }
                style={{
                  fontFamily: "var(--font-sans), 'Space Grotesk', system-ui, sans-serif",
                  fontSize: "clamp(1rem, 1.5vw, 1.3rem)",
                  fontWeight: 500,
                  letterSpacing: "0.1em",
                  color: "rgba(255,255,255,0.75)",
                  textTransform: "uppercase",
                  textShadow: "0 0 30px rgba(0,0,0,0.7)",
                }}
              >
                Connecting the systems that keep businesses moving.
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
