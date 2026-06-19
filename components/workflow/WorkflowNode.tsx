"use client"

import { useRef, useState, memo } from "react"
import { useFrame } from "@react-three/fiber"
import { Text, RoundedBox } from "@react-three/drei"
import * as THREE from "three"
import type { WorkflowNode as WNode } from "./types"

interface Props {
  node: WNode
  index: number
  visible: boolean
  scale: number
  isHovered: boolean
  isSelected: boolean
  onPointerOver: (id: string) => void
  onPointerOut: () => void
  onClick: (id: string, data?: Record<string, unknown>) => void
}

export const WorkflowNode = memo(function WorkflowNode({
  node, index, visible, scale,
  isHovered, isSelected,
  onPointerOver, onPointerOut, onClick,
}: Props) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef  = useRef<THREE.Mesh>(null)
  const glowRef  = useRef<THREE.Mesh>(null)

  // Entrance opacity
  const opacity = useRef(0)

  useFrame((state) => {
    if (!groupRef.current) return

    // Entrance fade-in
    if (visible && opacity.current < 1) {
      opacity.current = Math.min(1, opacity.current + 0.04)
      groupRef.current.scale.setScalar(opacity.current * scale * (isHovered ? 1.1 : 1))
    }

    // Idle float
    const t = state.clock.elapsedTime
    groupRef.current.position.y = node.position[1] + Math.sin(t * 0.5 + index) * 0.08

    // Hover scale
    const targetScale = scale * (isHovered ? 1.12 : 1) * opacity.current
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.1
    )

    // Glow pulse
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.15 + Math.sin(t * 2 + index) * 0.08 + (isHovered ? 0.15 : 0) + (isSelected ? 0.2 : 0)
    }
  })

  const color = new THREE.Color(node.color)

  return (
    <group
      ref={groupRef}
      position={node.position}
      scale={[0, 0, 0]}
      onClick={() => onClick(node.id, node.data)}
      onPointerOver={() => onPointerOver(node.id)}
      onPointerOut={onPointerOut}
      aria-label={node.label}
    >
      {/* Outer glow halo */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.1, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.15}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Main card body — glassmorphism */}
      <RoundedBox
        ref={meshRef}
        args={[2, 1, 0.5]}
        radius={0.12}
        smoothness={4}
        castShadow
      >
        <meshPhysicalMaterial
          color="#0a0a1a"
          transmission={0.85}
          roughness={0.1}
          metalness={0.1}
          ior={1.5}
          thickness={0.5}
          transparent
          opacity={0.88}
          envMapIntensity={1.2}
        />
      </RoundedBox>

      {/* Glowing border frame */}
      <RoundedBox args={[2.08, 1.08, 0.48]} radius={0.13} smoothness={4}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isSelected ? 0.9 : isHovered ? 0.7 : 0.45}
          wireframe
          depthWrite={false}
        />
      </RoundedBox>

      {/* Color accent bar (left edge) */}
      <mesh position={[-0.95, 0, 0.26]}>
        <boxGeometry args={[0.06, 0.72, 0.04]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Icon */}
      <Text
        position={[-0.52, 0, 0.28]}
        fontSize={0.34}
        anchorX="center"
        anchorY="middle"
      >
        {node.icon}
      </Text>

      {/* Label */}
      <Text
        position={[0.16, 0.06, 0.28]}
        fontSize={0.18}
        color="#ffffff"
        anchorX="left"
        anchorY="middle"
        font="/fonts/Inter-SemiBold.woff"
        maxWidth={1.3}
      >
        {node.label}
      </Text>

      {/* Type badge */}
      <Text
        position={[0.16, -0.2, 0.28]}
        fontSize={0.11}
        color={node.color}
        anchorX="left"
        anchorY="middle"
      >
        {node.type.toUpperCase()}
      </Text>

      {/* Selected ring */}
      {isSelected && (
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.2, 0.025, 8, 48]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  )
})
