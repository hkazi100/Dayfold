"use client"

import { useRef, useEffect } from "react"
import { useThree, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import * as THREE from "three"

interface Props {
  cameraPosition: [number, number, number]
  autoRotate: boolean
}

export function SceneSetup({ cameraPosition, autoRotate }: Props) {
  const { camera, scene } = useThree()
  const controlsRef = useRef<any>(null)

  useEffect(() => {
    camera.position.set(...cameraPosition)
    camera.updateProjectionMatrix()
  }, [camera, cameraPosition])

  useEffect(() => {
    scene.fog = new THREE.FogExp2(0x090a0f, 0.02)
    return () => { scene.fog = null }
  }, [scene])

  return (
    <>
      <ambientLight intensity={0.3} color="#090a0f" />
      <pointLight position={[10, 10, 10]}  intensity={1.0} color="#00F5FF" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#A855F7" />
      <pointLight position={[0, 8, 4]}    intensity={0.4} color="#ffffff" />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={20}
        autoRotate={autoRotate}
        autoRotateSpeed={0.2}
        enablePan
        maxPolarAngle={Math.PI * 0.8}
      />
    </>
  )
}
