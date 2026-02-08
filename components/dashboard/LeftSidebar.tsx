/* eslint-disable react-hooks/purity */
'use client'

import { FileText, Image, Video, Sparkles, Crop, Film } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useWorkflowStore } from '@/lib/store'
import { useState } from 'react'

const nodeTypes = [
  {
    type: 'text' as const,
    label: 'Text Node',
    icon: FileText,
    description: 'Simple text input',
  },
  {
    type: 'uploadImage' as const,
    label: 'Upload Image',
    icon: Image,
    description: 'Upload image files',
  },
  {
    type: 'uploadVideo' as const,
    label: 'Upload Video',
    icon: Video,
    description: 'Upload video files',
  },
  {
    type: 'llm' as const,
    label: 'Run LLM',
    icon: Sparkles,
    description: 'Execute AI model',
  },
  {
    type: 'cropImage' as const,
    label: 'Crop Image',
    icon: Crop,
    description: 'Crop images',
  },
  {
    type: 'extractFrame' as const,
    label: 'Extract Frame',
    icon: Film,
    description: 'Extract frame from video',
  },
]

export default function LeftSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const addNode = useWorkflowStore((state) => state.addNode)

  const handleAddNode = (type: typeof nodeTypes[0]['type']) => {
    // Add node at center of viewport
    const position = {
      x: Math.random() * 400 + 100,
      y: Math.random() * 400 + 100,
    }
    addNode(type, position)
  }

  if (collapsed) {
    return (
      <div className="w-16 border-r bg-background p-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(false)}
          className="w-full"
        >
          →
        </Button>
      </div>
    )
  }

  return (
    <aside className="w-80 border-r bg-background overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Node Types</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(true)}
          >
            ←
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search nodes..."
            className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
          />
        </div>

        {/* Quick Access Section */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            Quick Access
          </h3>
          <div className="space-y-2">
            {nodeTypes.map((node) => {
              const Icon = node.icon
              return (
                <Card
                  key={node.type}
                  className="p-3 hover:bg-accent cursor-pointer transition-colors"
                  onClick={() => handleAddNode(node.type)}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium">{node.label}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {node.description}
                      </p>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Instructions */}
        <Card className="p-4 bg-muted/50">
          <p className="text-xs text-muted-foreground">
            Click on a node type to add it to the canvas. Connect nodes by dragging from output handles to input handles.
          </p>
        </Card>
      </div>
    </aside>
  )
}