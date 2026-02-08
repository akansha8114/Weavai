/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from './prisma'
import { Edge } from 'reactflow'

type WorkflowNode = {
  id: string
  type: string
  data: any
}

type ExecutionContext = {
  executionId: string
  nodes: WorkflowNode[]
  edges: Edge[]
  type: 'full' | 'partial' | 'single'
  selectedNodes?: string[]
}

type NodeResult = {
  nodeId: string
  nodeType: string
  status: 'success' | 'failed' | 'running'
  output?: any
  error?: string
  duration: number
}

export async function executeWorkflow(context: ExecutionContext) {
  const startTime = Date.now()
  const nodeResults: NodeResult[] = []

  try {
    // Determine which nodes to execute
    const nodesToExecute = context.type === 'full'
      ? context.nodes
      : context.nodes.filter((node) => context.selectedNodes?.includes(node.id))

    // Build dependency graph
    const dependencyGraph = buildDependencyGraph(nodesToExecute, context.edges)

    // Topological sort to get execution order
    const executionOrder = topologicalSort(nodesToExecute, dependencyGraph)

    // Execute nodes in order (with parallel execution for independent nodes)
    for (const nodeId of executionOrder) {
      const node = nodesToExecute.find((n) => n.id === nodeId)
      if (!node) continue

      const nodeStart = Date.now()

      try {
        // Get inputs from connected nodes
        const inputs = getNodeInputs(node, context.edges, nodeResults)

        // Execute the node
        const output = await executeNode(node, inputs)

        const nodeDuration = Date.now() - nodeStart

        nodeResults.push({
          nodeId: node.id,
          nodeType: node.type,
          status: 'success',
          output,
          duration: nodeDuration,
        })
      } catch (error: any) {
        const nodeDuration = Date.now() - nodeStart

        nodeResults.push({
          nodeId: node.id,
          nodeType: node.type,
          status: 'failed',
          error: error.message,
          duration: nodeDuration,
        })

        // Stop execution on error for full workflows
        if (context.type === 'full') {
          throw error
        }
      }
    }

    // Update execution record
    const duration = Date.now() - startTime
    const hasFailures = nodeResults.some((r) => r.status === 'failed')

    await prisma.execution.update({
      where: { id: context.executionId },
      data: {
        status: hasFailures ? 'partial' : 'success',
        nodeResults: nodeResults,
        completedAt: new Date(),
        duration,
      },
    })

    return nodeResults
  } catch (error: any) {
    const duration = Date.now() - startTime

    await prisma.execution.update({
      where: { id: context.executionId },
      data: {
        status: 'failed',
        error: error.message,
        nodeResults: nodeResults,
        completedAt: new Date(),
        duration,
      },
    })

    throw error
  }
}

function buildDependencyGraph(
  nodes: WorkflowNode[],
  edges: Edge[]
): Map<string, string[]> {
  const graph = new Map<string, string[]>()

  nodes.forEach((node) => {
    graph.set(node.id, [])
  })

  edges.forEach((edge) => {
    const dependencies = graph.get(edge.target) || []
    dependencies.push(edge.source)
    graph.set(edge.target, dependencies)
  })

  return graph
}

function topologicalSort(
  nodes: WorkflowNode[],
  dependencyGraph: Map<string, string[]>
): string[] {
  const visited = new Set<string>()
  const stack: string[] = []

  function visit(nodeId: string) {
    if (visited.has(nodeId)) return

    visited.add(nodeId)

    const dependencies = dependencyGraph.get(nodeId) || []
    dependencies.forEach((depId) => visit(depId))

    stack.push(nodeId)
  }

  nodes.forEach((node) => visit(node.id))

  return stack
}

function getNodeInputs(
  node: WorkflowNode,
  edges: Edge[],
  nodeResults: NodeResult[]
): Record<string, any> {
  const inputs: Record<string, any> = {}

  // Find all edges targeting this node
  const incomingEdges = edges.filter((edge) => edge.target === node.id)

  incomingEdges.forEach((edge) => {
    const sourceResult = nodeResults.find((r) => r.nodeId === edge.source)
    if (sourceResult && sourceResult.status === 'success') {
      const handleId = edge.targetHandle || 'input'
      inputs[handleId] = sourceResult.output
    }
  })

  return inputs
}

async function executeNode(
  node: WorkflowNode,
  inputs: Record<string, any>
): Promise<any> {
  switch (node.type) {
    case 'text':
      return node.data.value || ''

    case 'uploadImage':
    case 'uploadVideo':
      return node.data.output || node.data.value

    case 'llm':
      return await executeLLMNode(node, inputs)

    case 'cropImage':
      return await executeCropImageNode(node, inputs)

    case 'extractFrame':
      return await executeExtractFrameNode(node, inputs)

    default:
      throw new Error(`Unknown node type: ${node.type}`)
  }
}

async function executeLLMNode(
  node: WorkflowNode,
  inputs: Record<string, any>
): Promise<string> {
  // This would trigger a Trigger.dev task
  // For now, we'll simulate the LLM call
  
  const systemPrompt = inputs.system_prompt || ''
  const userMessage = inputs.user_message || ''
  const images = inputs.images ? [inputs.images].flat() : []

  // TODO: Replace with actual Trigger.dev task
  // const result = await tasks.trigger('gemini-task', {
  //   model: node.data.config?.model || 'gemini-1.5-pro',
  //   systemPrompt,
  //   userMessage,
  //   images,
  // })

  // Simulated response
  return `AI Response to: "${userMessage.slice(0, 50)}..."`
}

async function executeCropImageNode(
  node: WorkflowNode,
  inputs: Record<string, any>
): Promise<string> {
  const imageUrl = inputs.image_url
  if (!imageUrl) {
    throw new Error('No image URL provided')
  }

  const config = node.data.config || {}
  const x = inputs.x_percent || config.x_percent || 0
  const y = inputs.y_percent || config.y_percent || 0
  const width = inputs.width_percent || config.width_percent || 100
  const height = inputs.height_percent || config.height_percent || 100

  // TODO: Replace with actual Trigger.dev FFmpeg task
  // const result = await tasks.trigger('ffmpeg-crop', {
  //   imageUrl,
  //   x, y, width, height,
  // })

  // Simulated cropped image URL
  return `${imageUrl}?crop=${x},${y},${width},${height}`
}

async function executeExtractFrameNode(
  node: WorkflowNode,
  inputs: Record<string, any>
): Promise<string> {
  const videoUrl = inputs.video_url
  if (!videoUrl) {
    throw new Error('No video URL provided')
  }

  const config = node.data.config || {}
  const timestamp = inputs.timestamp || config.timestamp || '0'

  // TODO: Replace with actual Trigger.dev FFmpeg task
  // const result = await tasks.trigger('ffmpeg-extract-frame', {
  //   videoUrl,
  //   timestamp,
  // })

  // Simulated frame URL
  return `${videoUrl}?frame=${timestamp}`
}