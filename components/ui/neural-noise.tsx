"use client"

import { useEffect, useRef, useCallback } from "react"

interface NeuralNoiseProps {
  color?: [number, number, number]
  opacity?: number
  speed?: number
  scene?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}

const SCENE_CONFIG: Record<
  number,
  { color: [number, number, number]; speed: number; opacity: number }
> = {
  0: { color: [0.2, 0.2, 0.2], speed: 0.0001, opacity: 0.15 },
  1: { color: [0.3, 0.3, 0.3], speed: 0.0002, opacity: 0.2 },
  2: { color: [0.4, 0.4, 0.4], speed: 0.0003, opacity: 0.3 },
  3: { color: [0.5, 0.5, 0.5], speed: 0.001, opacity: 0.45 },
  4: { color: [0.35, 0.35, 0.35], speed: 0, opacity: 0.3 },
  5: { color: [0.6, 0.6, 0.6], speed: 0.0006, opacity: 0.4 },
  6: { color: [0.8, 0.8, 0.8], speed: 0.0003, opacity: 0.35 },
  7: { color: [1.0, 1.0, 1.0], speed: 0.0002, opacity: 0.3 },
  8: { color: [1.0, 1.0, 1.0], speed: 0.0001, opacity: 0.25 },
}

export function NeuralNoise({
  color = [0.3, 0.3, 0.3],
  opacity = 0.25,
  speed = 0.0003,
  scene = 1,
}: NeuralNoiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glRef = useRef<WebGLRenderingContext | null>(null)
  const uniformsRef = useRef<Record<string, WebGLUniformLocation | null>>({})
  const pointerRef = useRef({ x: 0, y: 0, tX: 0, tY: 0 })
  const animFrameRef = useRef<number>(0)
  const sceneRef = useRef(scene)
  sceneRef.current = scene

  const config = SCENE_CONFIG[scene] || SCENE_CONFIG[1]
  const finalColor = color
  const finalSpeed = speed
  const finalOpacity = opacity

  const lerp = useCallback(
    (a: number, b: number, t: number) => a + (b - a) * t,
    [],
  )

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return

    const dpr = Math.min(window.devicePixelRatio, 2)
    const gl =
      canvasEl.getContext("webgl") ||
      canvasEl.getContext("experimental-webgl")
    if (!gl) return

    glRef.current = gl

    const vsSource = `
      precision mediump float;
      varying vec2 vUv;
      attribute vec2 a_position;
      void main() {
        vUv = 0.5 * (a_position + 1.0);
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `

    const fsSource = `
      precision mediump float;
      varying vec2 vUv;
      uniform float u_time;
      uniform float u_ratio;
      uniform vec2 u_pointer_position;
      uniform vec3 u_color;
      uniform float u_speed;
      vec2 rotate(vec2 uv, float th) {
        return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
      }
      float neuro_shape(vec2 uv, float t, float p) {
        vec2 sine_acc = vec2(0.0);
        vec2 res = vec2(0.0);
        float scale = 8.0;
        for (int j = 0; j < 15; j++) {
          uv = rotate(uv, 1.0);
          sine_acc = rotate(sine_acc, 1.0);
          vec2 layer = uv * scale + float(j) + sine_acc - t;
          sine_acc += sin(layer) + 2.4 * p;
          res += (0.5 + 0.5 * cos(layer)) / scale;
          scale *= 1.2;
        }
        return res.x + res.y;
      }
      void main() {
        vec2 uv = 0.5 * vUv;
        uv.x *= u_ratio;
        vec2 pointer = vUv - u_pointer_position;
        pointer.x *= u_ratio;
        float p = clamp(length(pointer), 0.0, 1.0);
        p = 0.5 * pow(1.0 - p, 2.0);
        float t = u_speed * u_time;
        vec3 col = vec3(0.0);
        float noise = neuro_shape(uv, t, p);
        noise = 1.2 * pow(noise, 3.0);
        noise += pow(noise, 10.0);
        noise = max(0.0, noise - 0.5);
        noise *= (1.0 - length(vUv - 0.5));
        col = u_color * noise;
        gl_FragColor = vec4(col, noise);
      }
    `

    function createShader(
      gl: WebGLRenderingContext,
      source: string,
      type: number,
    ): WebGLShader | null {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader))
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    function createProgram(
      gl: WebGLRenderingContext,
      vs: WebGLShader,
      fs: WebGLShader,
    ): WebGLProgram | null {
      const program = gl.createProgram()
      if (!program) return null
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(program))
        return null
      }
      return program
    }

    function getUniforms(
      gl: WebGLRenderingContext,
      program: WebGLProgram,
    ): Record<string, WebGLUniformLocation | null> {
      const uniforms: Record<string, WebGLUniformLocation | null> = {}
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i)
        if (info) {
          uniforms[info.name] = gl.getUniformLocation(program, info.name)
        }
      }
      return uniforms
    }

    const vertexShader = createShader(gl, vsSource, gl.VERTEX_SHADER)
    const fragmentShader = createShader(gl, fsSource, gl.FRAGMENT_SHADER)
    if (!vertexShader || !fragmentShader) return

    const shaderProgram = createProgram(gl, vertexShader, fragmentShader)
    if (!shaderProgram) return

    const uniforms = getUniforms(gl, shaderProgram)
    uniformsRef.current = uniforms

    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const vertexBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    gl.useProgram(shaderProgram)

    const positionLocation = gl.getAttribLocation(shaderProgram, "a_position")
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

    function resizeCanvas() {
      const w = window.innerWidth
      const h = window.innerHeight
      canvasEl.width = w * dpr
      canvasEl.height = h * dpr
      canvasEl.style.width = `${w}px`
      canvasEl.style.height = `${h}px`
      if (uniforms.u_ratio) {
        gl.uniform1f(uniforms.u_ratio, canvasEl.width / canvasEl.height)
      }
      gl.viewport(0, 0, canvasEl.width, canvasEl.height)
    }

    resizeCanvas()

    const prevColor = { r: config.color[0], g: config.color[1], b: config.color[2] }
    let currentColor = [...config.color]

    function render() {
      const currentScene = sceneRef.current
      const targetConfig = SCENE_CONFIG[currentScene] || SCENE_CONFIG[1]

      currentColor[0] = lerp(currentColor[0], targetConfig.color[0], 0.02)
      currentColor[1] = lerp(currentColor[1], targetConfig.color[1], 0.02)
      currentColor[2] = lerp(currentColor[2], targetConfig.color[2], 0.02)

      const ptr = pointerRef.current
      ptr.x += (ptr.tX - ptr.x) * 0.2
      ptr.y += (ptr.tY - ptr.y) * 0.2

      const currentTime = performance.now()

      if (uniforms.u_time) gl.uniform1f(uniforms.u_time, currentTime)
      if (uniforms.u_pointer_position)
        gl.uniform2f(
          uniforms.u_pointer_position,
          ptr.x / window.innerWidth,
          1 - ptr.y / window.innerHeight,
        )
      if (uniforms.u_color)
        gl.uniform3f(
          uniforms.u_color,
          currentColor[0],
          currentColor[1],
          currentColor[2],
        )
      if (uniforms.u_speed) gl.uniform1f(uniforms.u_speed, targetConfig.speed)

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      animFrameRef.current = requestAnimationFrame(render)
    }

    render()

    const onResize = () => resizeCanvas()
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tX = e.clientX
      pointerRef.current.tY = e.clientY
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        pointerRef.current.tX = e.touches[0].clientX
        pointerRef.current.tY = e.touches[0].clientY
      }
    }

    window.addEventListener("resize", onResize)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("touchmove", onTouchMove, { passive: true })

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("touchmove", onTouchMove)
    }
  }, [lerp, config.color, config.speed, finalColor, finalSpeed])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 205,
        opacity: finalOpacity,
      }}
    />
  )
}
