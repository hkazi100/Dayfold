"use client"

import { Suspense, useCallback, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { WorkflowNode }   from "./WorkflowNode"
import { ConnectionLine } from "./ConnectionLine"
import { SceneSetup }     from "./SceneSetup"
import { useResponsiveCamera, useNodeInteraction, useWorkflowAnimation } from "./hooks"
import { WORKFLOW_NODES, WORKFLOW_CONNECTIONS, type WorkflowNode as WNode, type WorkflowConnection } from "./types"

interface Workflow3DProps {
  nodes?:       WNode[]
  connections?: WorkflowConnection[]
  onNodeSelect?: (id: string) => void
}

export default function Workflow3D({
  nodes       = WORKFLOW_NODES,
  connections = WORKFLOW_CONNECTIONS,
  onNodeSelect,
}: Workflow3DProps) {
  const camConfig = useResponsiveCamera()
  const visible   = useWorkflowAnimation(nodes.length)
  const { hovered, selected, handlePointerOver, handlePointerOut, handleClick } =
    useNodeInteraction(onNodeSelect)

  const [selectedNode, setSelectedNode] = useState<WNode | null>(null)

  const onClickNode = useCallback((id: string, data?: Record<string, unknown>) => {
    handleClick(id, data)
    setSelectedNode(nodes.find(n => n.id === id) ?? null)
  }, [handleClick, nodes])

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1,
        background: "radial-gradient(ellipse at center, #1a1a2e 0%, #0a0a0f 50%, #000000 100%)",
      }}
    >
      <Canvas
        camera={{ fov: 45, position: camConfig.position, near: 0.1, far: 100 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: 3, // ACESFilmicToneMapping
          toneMappingExposure: 1.2,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={null}>
          <SceneSetup
            cameraPosition={camConfig.position}
            autoRotate={camConfig.autoRotate}
          />

          {/* Connections rendered first (behind nodes) */}
          {connections.map(conn => (
            <ConnectionLine key={`${conn.source}-${conn.target}`} connection={conn} nodes={nodes} />
          ))}

          {/* Nodes */}
          {nodes.map((node, i) => (
            <WorkflowNode
              key={node.id}
              node={node}
              index={i}
              visible={visible[i] ?? false}
              scale={camConfig.nodeScale}
              isHovered={hovered === node.id}
              isSelected={selected === node.id}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
              onClick={onClickNode}
            />
          ))}
        </Suspense>
      </Canvas>

      {/* Node detail panel */}
      {selectedNode && (
        <div
          style={{
            position: "absolute",
            bottom: 32,
            left: 32,
            background: "rgba(10,10,26,0.85)",
            backdropFilter: "blur(16px)",
            border: `1px solid ${selectedNode.color}44`,
            borderRadius: 12,
            padding: "16px 20px",
            minWidth: 220,
            pointerEvents: "auto",
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 22 }}>{selectedNode.icon}</span>
            <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{selectedNode.label}</span>
          </div>
          <div style={{
            display: "inline-block",
            background: `${selectedNode.color}22`,
            color: selectedNode.color,
            borderRadius: 4,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
          }}>
            {selectedNode.type.toUpperCase()}
          </div>
          <button
            onClick={() => setSelectedNode(null)}
            style={{
              position: "absolute", top: 10, right: 12,
              background: "none", border: "none", color: "#666",
              cursor: "pointer", fontSize: 16,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Legend */}
      <div style={{
        position: "absolute",
        top: 24,
        right: 24,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
      }}>
        {(["trigger","action","logic","output"] as const).map(type => (
          <div key={type} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 10, height: 10, borderRadius: 2,
              background: type === "trigger" ? "#00F5FF"
                        : type === "action"  ? "#A855F7"
                        : type === "logic"   ? "#F59E0B"
                        : "#10B981",
            }} />
            <span style={{ color: "#ffffff88", fontSize: 11, textTransform: "capitalize" }}>{type}</span>
          </div>
        ))}
      </div>

      {/* Hint */}
      <div style={{
        position: "absolute",
        bottom: 24,
        right: 24,
        color: "#ffffff44",
        fontSize: 11,
        pointerEvents: "none",
        textAlign: "right",
      }}>
        Drag to orbit · Scroll to zoom · Click node to inspect
      </div>
    </div>
  )
}
