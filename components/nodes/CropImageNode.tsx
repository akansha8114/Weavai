'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Crop } from 'lucide-react'
import { useWorkflowStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function CropImageNode({ id, data }: NodeProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)

  const handleConfigChange = (key: string, value: string) => {
    updateNodeData(id, {
      config: {
        ...data.config,
        [key]: value,
      },
    })
  }

  const isRunning = data.status === 'running'
  const hasOutput = data.output

  return (
    <Card
      className={cn(
        'min-w-[300px] shadow-lg',
        isRunning && 'node-running'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b bg-muted/50">
        <div className="p-1.5 rounded bg-primary/10">
          <Crop className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Crop Parameters */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">X %</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={data.config?.x_percent || 0}
              onChange={(e) => handleConfigChange('x_percent', e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Y %</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={data.config?.y_percent || 0}
              onChange={(e) => handleConfigChange('y_percent', e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Width %</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={data.config?.width_percent || 100}
              onChange={(e) => handleConfigChange('width_percent', e.target.value)}
              placeholder="100"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Height %</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={data.config?.height_percent || 100}
              onChange={(e) => handleConfigChange('height_percent', e.target.value)}
              placeholder="100"
            />
          </div>
        </div>

        {/* Status */}
        {isRunning && (
          <div className="text-xs text-primary flex items-center gap-2">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
            Cropping image...
          </div>
        )}

        {/* Output Preview */}
        {hasOutput && data.status === 'success' && (
          <div className="mt-2">
            <img
              src={data.output}
              alt="Cropped"
              className="w-full h-auto rounded-lg border"
            />
          </div>
        )}

        {data.status === 'error' && (
          <div className="text-xs text-red-500 p-2 bg-red-50 rounded">
            {data.error}
          </div>
        )}
      </div>

      {/* Input Handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="image_url"
        style={{ top: '25%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="x_percent"
        style={{ top: '40%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="y_percent"
        style={{ top: '55%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="width_percent"
        style={{ top: '70%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="height_percent"
        style={{ top: '85%' }}
        className="!bg-primary !w-3 !h-3"
      />

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="output"
        className="!bg-primary !w-3 !h-3"
      />
    </Card>
  )
}

export default memo(CropImageNode)