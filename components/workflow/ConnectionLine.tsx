"use client"

import { useRef, useMemo, memo } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import type { WorkflowNode, WorkflowConnection } from "./types"

interface Props {
  connection: WorkflowConnection
  nodes: WorkflowNode[]
}

export const ConnectionLine = memo(function ConnectionLine({ connection, nodes }: Props) {
  const tubeRef  = useRef<THREE.Mesh>(null)
  const glowRef  = useRef<THREE.Mesh>(null)
  const dashOffset = useRef(0)

  const src = nodes.find(n => n.id === connection.source)
  const tgt = nodes.find(n => n.id === connection.target)

  const { curve, tubePath } = useMemo(() => {
    if (!src || !tgt) return { curve: null, tubePath: null }

    const s = new THREE.Vector3(...src.position)
    const t = new THREE.Vector3(...tgt.position)
    const mid = s.clone().lerp(t, 0.5)
    const dx = t.x - s.x
    const dy = t.y - s.y

    // Control points for smooth bezier feel
    const cp1 = new THREE.Vector3(s.x + dx * 0.3, s.y + 0.8, s.z)
    const cp2 = new THREE.Vector3(t.x - dx * 0.3, t.y - 0.8, t.z)

    const curve = new THREE.CatmullRomCurve3([s, cp1, mid, cp2, t], false, "catmullrom", 0.5)
    const tubePath = new THREE.TubeGeometry(curve, 40, 0.025, 6, false)

    return { curve, tubePath }
  }, [src, tgt])

  // Animated dash material via UV offset
  const material = useMemo(() => {
    if (!connection.animated) {
      return new THREE.MeshBasicMaterial({
        color: "#A855F7",
        transparent: true,
        opacity: 0.5,
      })
    }
    // Gradient via vertex colors approximation
    return new THREE.MeshBasicMaterial({
      color: connection.type === "main" ? "#00F5FF" : "#A855F7",
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  }, [connection])

  const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: connection.type === "main" ? "#00F5FF" : "#A855F7",
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), [connection.type])

  const glowTube = useMemo(() => {
    if (!src || !tgt) return null
    const s = new THREE.Vector3(...src.position)
    const t = new THREE.Vector3(...tgt.position)
    const mid = s.clone().lerp(t, 0.5)
    const dx = t.x - s.x
    const cp1 = new THREE.Vector3(s.x + dx * 0.3, s.y + 0.8, s.z)
    const cp2 = new THREE.Vector3(t.x - dx * 0.3, t.y - 0.8, t.z)
    const c = new THREE.CatmullRomCurve3([s, cp1, mid, cp2, t], false, "catmullrom", 0.5)
    return new THREE.TubeGeometry(c, 40, 0.08, 6, false)
  }, [src, tgt])

  // Animated flow particles
  const particles = useMemo(() => {
    if (!connection.animated || !curve) return []
    return Array.from({ length: 4 }, (_, i) => i / 4)
  }, [connection.animated, curve])

  const particleRefs = useRef<THREE.Mesh[]>([])

  useFrame((_, delta) => {
    if (!connection.animated) return
    dashOffset.current = (dashOffset.current + delta * 0.5) % 1

    particles.forEach((offset, i) => {
      const p = particleRefs.current[i]
      if (!p || !curve) return
      const t = (offset + dashOffset.current) % 1
      const pos = curve.getPoint(t)
      p.position.copy(pos)
    })
  })

  if (!tubePath || !src || !tgt) return null

  return (
    <group>
      {/* Glow tube */}
      {glowTube && (
        <mesh ref={glowRef} geometry={glowTube} material={glowMaterial} />
      )}

      {/* Main tube */}
      <mesh ref={tubeRef} geometry={tubePath} material={material} />

      {/* Flow particles */}
      {connection.animated && particles.map((_, i) => (
        <mesh
          key={i}
          ref={el => { if (el) particleRefs.current[i] = el }}
        >
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial
            color={connection.type === "main" ? "#00F5FF" : "#A855F7"}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  )
})
