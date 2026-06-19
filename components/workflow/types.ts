export interface WorkflowNode {
  id: string
  type: "trigger" | "action" | "logic" | "output"
  position: [number, number, number]
  label: string
  icon: string
  color: string
  data?: Record<string, unknown>
}

export interface WorkflowConnection {
  source: string
  target: string
  type: "main" | "alternate"
  animated?: boolean
}

export const NODE_COLORS: Record<WorkflowNode["type"], string> = {
  trigger:  "#00F5FF",
  action:   "#A855F7",
  logic:    "#F59E0B",
  output:   "#10B981",
}

export const WORKFLOW_NODES: WorkflowNode[] = [
  { id: "n1", type: "trigger", position: [-6,  2, 0], label: "Webhook Trigger",  icon: "⚡", color: "#00F5FF" },
  { id: "n2", type: "action",  position: [-2,  2, 0], label: "HTTP Request",     icon: "🌐", color: "#A855F7" },
  { id: "n3", type: "logic",   position: [ 2,  2, 0], label: "IF Condition",     icon: "◆",  color: "#F59E0B" },
  { id: "n4", type: "action",  position: [ 6,  0, 0], label: "Send Email",       icon: "✉",  color: "#A855F7" },
  { id: "n5", type: "action",  position: [ 6,  4, 0], label: "Slack Message",    icon: "💬", color: "#A855F7" },
  { id: "n6", type: "action",  position: [-6, -2, 0], label: "Schedule Trigger", icon: "🕐", color: "#00F5FF" },
  { id: "n7", type: "action",  position: [-2, -2, 0], label: "Set Variable",     icon: "⚙",  color: "#A855F7" },
  { id: "n8", type: "logic",   position: [ 2, -2, 0], label: "Switch",           icon: "⇄",  color: "#F59E0B" },
  { id: "n9", type: "output",  position: [ 6, -2, 0], label: "Database Write",   icon: "🗃",  color: "#10B981" },
  { id:"n10", type: "output",  position: [ 0, -5, 0], label: "Final Output",     icon: "✓",  color: "#10B981" },
]

export const WORKFLOW_CONNECTIONS: WorkflowConnection[] = [
  { source: "n1",  target: "n2",  type: "main",      animated: true  },
  { source: "n2",  target: "n3",  type: "main",      animated: true  },
  { source: "n3",  target: "n4",  type: "alternate", animated: true  },
  { source: "n3",  target: "n5",  type: "main",      animated: true  },
  { source: "n6",  target: "n7",  type: "main",      animated: true  },
  { source: "n7",  target: "n8",  type: "main",      animated: true  },
  { source: "n8",  target: "n9",  type: "main",      animated: true  },
  { source: "n8",  target: "n10", type: "alternate", animated: true  },
  { source: "n4",  target: "n10", type: "main",      animated: false },
  { source: "n9",  target: "n10", type: "main",      animated: false },
]
