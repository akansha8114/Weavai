'use client'

import { useCallback, useRef } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  BackgroundVariant,
  Panel,
} from 'reactflow'
//import 'reactflow/dist/style.css'

import { useWorkflowStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Play, Save, Download } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import TextNode from '@/components/nodes/TextNode'
import UploadImageNode from '@/components/nodes/UploadImageNode'
import UploadVideoNode from '@/components/nodes/UploadVideoNode'
import LLMNode from '@/components/nodes/LLMNode'
import CropImageNode from '@/components/nodes/CropImageNode'
import ExtractFrameNode from '@/components/nodes/ExtractFrameNode'
import { useAuth } from '@clerk/nextjs'

const nodeTypes = {
  text: TextNode,
  uploadImage: UploadImageNode,
  uploadVideo: UploadVideoNode,
  llm: LLMNode,
  cropImage: CropImageNode,
  extractFrame: ExtractFrameNode,
}

function WorkflowCanvasInner() {
  const { userId } = useAuth()
  const { toast } = useToast()
  const reactFlowWrapper = useRef<HTMLDivElement>(null)

  const nodes = useWorkflowStore((state) => state.nodes)
  const edges = useWorkflowStore((state) => state.edges)
  const onNodesChange = useWorkflowStore((state) => state.onNodesChange)
  const onEdgesChange = useWorkflowStore((state) => state.onEdgesChange)
  const onConnect = useWorkflowStore((state) => state.onConnect)
  const executionStatus = useWorkflowStore((state) => state.executionStatus)

  const handleSaveWorkflow = async () => {
    try {
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'My Workflow',
          nodes,
          edges,
        }),
      })
      
      if (response.ok) {
        toast({
          title: "Success",
          description: "Workflow saved successfully!",
        })
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      console.error('Failed to save workflow:', error)
      toast({
        title: "Error",
        description: "Failed to save workflow",
        variant: "destructive",
      })
    }
  }

  const handleExportWorkflow = () => {
    const workflow = {
      nodes,
      edges,
      version: '1.0',
      exportedAt: new Date().toISOString(),
    }
    
    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `workflow-${Date.now()}.json`
    link.click()
    
    toast({
      title: "Success",
      description: "Workflow exported successfully!",
    })
  }

  const handleRunWorkflow = async () => {
    if (nodes.length === 0) {
      toast({
        title: "Error",
        description: "Add some nodes first!",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodes,
          edges,
          type: 'full',
        }),
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Workflow Started",
          description: "Your workflow is now running...",
        })
        console.log('Execution started:', data.executionId)
      }
    } catch (error) {
      console.error('Failed to execute workflow:', error)
      toast({
        title: "Error",
        description: "Failed to execute workflow",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="h-full w-full" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="bg-background border border-border"
        />
        
        {/* Action Panel */}
        <Panel position="top-right" className="space-x-2">
          <Button
            onClick={handleRunWorkflow}
            disabled={executionStatus === 'running' || nodes.length === 0}
            className="shadow-lg"
          >
            <Play className="h-4 w-4 mr-2" />
            Run Workflow
          </Button>
          <Button
            onClick={handleSaveWorkflow}
            variant="outline"
            className="shadow-lg"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button
            onClick={handleExportWorkflow}
            variant="outline"
            className="shadow-lg"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </Panel>

        {/* Status Indicator */}
        {executionStatus === 'running' && (
          <Panel position="top-center">
            <div className="bg-primary text-primary-foreground px-4 py-2 rounded-md shadow-lg flex items-center gap-2">
              <div className="h-2 w-2 bg-white rounded-full animate-pulse" />
              Workflow Running...
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  )
}

export default function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner />
    </ReactFlowProvider>
  )
}