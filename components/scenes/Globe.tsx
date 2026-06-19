"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { SphereGeometry, MeshStandardMaterial, Mesh, TextureLoader } from "three"

export function Globe() {
  const meshRef = useRef<Mesh>(null!)

  const geometry = useMemo(() => new SphereGeometry(1.5, 64, 64), [])
  
  const texture = useMemo(() => {
    const loader = new TextureLoader()
    return loader.load("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
  }, [])

  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0.1,
      }),
    [texture]
  )

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001
    }
  })

  return <mesh ref={meshRef} geometry={geometry} material={material} />
}