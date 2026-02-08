'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Film } from 'lucide-react'
import { useWorkflowStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function ExtractFrameNode({ id, data }: NodeProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)

  const handleTimestampChange = (value: string) => {
    updateNodeData(id, {
      config: {
        ...data.config,
        timestamp: value,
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
          <Film className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Timestamp Input */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">
            Timestamp (seconds or %)
          </label>
          <Input
            type="text"
            value={data.config?.timestamp || '0'}
            onChange={(e) => handleTimestampChange(e.target.value)}
            placeholder="0 or 50%"
          />
          <p className="text-xs text-muted-foreground">
            Enter seconds (e.g., 10) or percentage (e.g., 50%)
          </p>
        </div>

        {/* Status */}
        {isRunning && (
          <div className="text-xs text-primary flex items-center gap-2">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
            Extracting frame...
          </div>
        )}

        {/* Output Preview */}
        {hasOutput && data.status === 'success' && (
          <div className="mt-2">
            <img
              src={data.output}
              alt="Extracted frame"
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
        id="video_url"
        style={{ top: '35%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="timestamp"
        style={{ top: '65%' }}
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

export default memo(ExtractFrameNode)