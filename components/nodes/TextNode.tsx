'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { FileText } from 'lucide-react'
import { useWorkflowStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function TextNode({ id, data }: NodeProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNodeData(id, { value: e.target.value })
  }

  const isRunning = data.status === 'running'

  return (
    <Card
      className={cn(
        'min-w-[280px] shadow-lg',
        isRunning && 'node-running'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b bg-muted/50">
        <div className="p-1.5 rounded bg-primary/10">
          <FileText className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      {/* Content */}
      <div className="p-3 space-y-2">
        <Textarea
          value={data.value || ''}
          onChange={handleTextChange}
          placeholder="Enter text..."
          className="min-h-[100px] resize-none"
        />

        {data.status === 'error' && (
          <div className="text-xs text-red-500">{data.error}</div>
        )}
      </div>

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

export default memo(TextNode)