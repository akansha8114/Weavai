'use client'

import { memo } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from '@/components/ui/card'
import { Sparkles } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useWorkflowStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const GEMINI_MODELS = [
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
  { value: 'gemini-pro', label: 'Gemini Pro' },
]

function LLMNode({ id, data }: NodeProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)

  const handleModelChange = (value: string) => {
    updateNodeData(id, {
      config: { ...data.config, model: value },
    })
  }

  const isRunning = data.status === 'running'
  const hasOutput = data.output

  return (
    <Card
      className={cn(
        'min-w-[320px] shadow-lg',
        isRunning && 'node-running'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b bg-muted/50">
        <div className="p-1.5 rounded bg-primary/10">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Model Selection */}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Model</label>
          <Select
            value={data.config?.model || 'gemini-1.5-pro'}
            onValueChange={handleModelChange}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {GEMINI_MODELS.map((model) => (
                <SelectItem key={model.value} value={model.value}>
                  {model.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        {isRunning && (
          <div className="text-xs text-primary flex items-center gap-2">
            <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
            Generating response...
          </div>
        )}

        {/* Output Display */}
        {hasOutput && data.status === 'success' && (
          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1">Output:</div>
            <div className="text-sm whitespace-pre-wrap max-h-[200px] overflow-y-auto">
              {typeof data.output === 'string' ? data.output : JSON.stringify(data.output, null, 2)}
            </div>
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
        id="system_prompt"
        style={{ top: '30%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="user_message"
        style={{ top: '50%' }}
        className="!bg-primary !w-3 !h-3"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="images"
        style={{ top: '70%' }}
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

export default memo(LLMNode)