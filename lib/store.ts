import { create } from 'zustand'
import { Node, Edge, Connection, addEdge, applyNodeChanges, applyEdgeChanges, NodeChange, EdgeChange } from 'reactflow'

export type NodeType = 'text' | 'uploadImage' | 'uploadVideo' | 'llm' | 'cropImage' | 'extractFrame'

export type NodeData = {
  label: string
  value?: string | number | boolean  // Replace 'any' with a union of expected types
  output?: Record<string, unknown>  // Use 'unknown' for safer typing, or a specific type like 'string' or 'File'
  status?: 'idle' | 'running' | 'success' | 'error'
  error?: string
  config?: Record<string, string | number | boolean>  // Specify allowed value types in config
}

export type WorkflowNode = Node<NodeData>

interface WorkflowState {
  nodes: WorkflowNode[]
  edges: Edge[]
  selectedNodes: string[]
  executionStatus: 'idle' | 'running' | 'success' | 'error'
  currentExecutionId: string | null
  
  // Actions
  setNodes: (nodes: WorkflowNode[]) => void
  setEdges: (edges: Edge[]) => void
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  addNode: (type: NodeType, position: { x: number; y: number }) => void
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void
  deleteNode: (nodeId: string) => void
  setSelectedNodes: (nodeIds: string[]) => void
  setExecutionStatus: (status: 'idle' | 'running' | 'success' | 'error') => void
  setCurrentExecutionId: (id: string | null) => void
  resetWorkflow: () => void
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodes: [],
  executionStatus: 'idle',
  currentExecutionId: null,

  setNodes: (nodes) => set({ nodes }),
  
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[],
    })
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    })
  },

  onConnect: (connection) => {
    // Validate connection types
    const sourceNode = get().nodes.find((n) => n.id === connection.source)
    const targetNode = get().nodes.find((n) => n.id === connection.target)

    if (!sourceNode || !targetNode) return

    // Type-safe connection validation
    const isValidConnection = validateConnection(
      sourceNode.type as NodeType,
      connection.sourceHandle || '',
      targetNode.type as NodeType,
      connection.targetHandle || ''
    )

    if (!isValidConnection) {
      console.warn('Invalid connection type')
      return
    }

    set({
      edges: addEdge({ ...connection, animated: true }, get().edges),
    })
  },

  addNode: (type, position) => {
    const newNode: WorkflowNode = {
      id: `${type}-${Date.now()}`,
      type,
      position,
      data: {
        label: getNodeLabel(type),
        status: 'idle',
      },
    }
    set({ nodes: [...get().nodes, newNode] })
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
    })
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
    })
  },

  setSelectedNodes: (nodeIds) => set({ selectedNodes: nodeIds }),

  setExecutionStatus: (status) => set({ executionStatus: status }),

  setCurrentExecutionId: (id) => set({ currentExecutionId: id }),

  resetWorkflow: () =>
    set({
      nodes: [],
      edges: [],
      selectedNodes: [],
      executionStatus: 'idle',
      currentExecutionId: null,
    }),
}))

// Helper functions
function getNodeLabel(type: NodeType): string {
  const labels: Record<NodeType, string> = {
    text: 'Text Node',
    uploadImage: 'Upload Image',
    uploadVideo: 'Upload Video',
    llm: 'Run LLM',
    cropImage: 'Crop Image',
    extractFrame: 'Extract Frame',
  }
  return labels[type] || 'Node'
}

function validateConnection(
  sourceType: NodeType,
  sourceHandle: string,
  targetType: NodeType,
  targetHandle: string
): boolean {
  // Define valid connection rules
  const rules: Record<string, string[]> = {
    'text-output': ['text', 'system_prompt', 'user_message'],
    'uploadImage-output': ['images', 'image_url'],
    'uploadVideo-output': ['video_url'],
    'llm-output': ['text', 'user_message'],
    'cropImage-output': ['images', 'image_url'],
    'extractFrame-output': ['images', 'image_url'],
  }

  const key = `${sourceType}-${sourceHandle}`
  const validTargets = rules[key] || []

  return validTargets.includes(targetHandle)
}