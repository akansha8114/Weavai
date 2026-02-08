/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Clock,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date-utils'

type ExecutionStatus = 'success' | 'failed' | 'partial' | 'running'
type ExecutionType = 'full' | 'partial' | 'single'

interface NodeResult {
  nodeId: string
  nodeType: string
  status: 'success' | 'failed' | 'running'
  duration: number
  output?: any
  error?: string
}

interface Execution {
  id: string
  type: ExecutionType
  status: ExecutionStatus
  startedAt: string
  duration?: number
  nodeResults: NodeResult[]
}

export default function RightSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [executions, setExecutions] = useState<Execution[]>([])
  const [expandedExecution, setExpandedExecution] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    ;(async () => {
      try {
        const response = await fetch('/api/executions')
        if (!response.ok) return

        const data = await response.json()
        if (isMounted) {
          setExecutions(data.executions ?? [])
        }
      } catch (error) {
        console.error('Failed to fetch executions:', error)
      }
    })()

    return () => {
      isMounted = false
    }
  }, [])

  if (collapsed) {
    return (
      <div className="w-16 border-l bg-background p-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(false)}
          className="w-full"
        >
          ←
        </Button>
      </div>
    )
  }

  return (
    <aside className="w-80 border-l bg-background overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Workflow History</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(true)}
          >
            →
          </Button>
        </div>

        {/* Executions List */}
        <div className="space-y-2">
          {executions.length === 0 ? (
            <Card className="p-8 text-center">
              <Clock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No executions yet. Run your workflow to see history here.
              </p>
            </Card>
          ) : (
            executions.map((execution) => (
              <ExecutionCard
                key={execution.id}
                execution={execution}
                isExpanded={expandedExecution === execution.id}
                onToggle={() =>
                  setExpandedExecution(
                    expandedExecution === execution.id ? null : execution.id
                  )
                }
              />
            ))
          )}
        </div>
      </div>
    </aside>
  )
}

function ExecutionCard({
  execution,
  isExpanded,
  onToggle,
}: {
  execution: Execution
  isExpanded: boolean
  onToggle: () => void
}) {
  const statusIcon: Record<ExecutionStatus, React.ReactNode> = {

    success: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    failed: <XCircle className="h-4 w-4 text-red-500" />,
    partial: <CheckCircle2 className="h-4 w-4 text-yellow-500" />,
    running: <Clock className="h-4 w-4 text-blue-500 animate-spin" />,
  }

  const typeLabel: Record<ExecutionType, string> = {
    full: 'Full Workflow',
    partial: 'Partial Run',
    single: 'Single Node',
  }

  return (
    <Card className="p-3 hover:bg-accent cursor-pointer transition-colors">
      <div onClick={onToggle}>
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            {statusIcon[execution.status]}
            <span className="text-sm font-medium">
              {typeLabel[execution.type]}
            </span>
          </div>
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </div>

        <div className="space-y-1 text-xs text-muted-foreground">
          <div>
            {formatDistanceToNow(new Date(execution.startedAt))}
          </div>
          {execution.duration && (
            <div>
              Duration: {(execution.duration / 1000).toFixed(2)}s
            </div>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-2 border-t pt-3">
          {execution.nodeResults.map((result, idx) => (
            <div
              key={idx}
              className="text-xs space-y-1 p-2 rounded bg-muted/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  {result.nodeType} ({result.nodeId.split('-')[0]})
                </span>
                <span className="text-muted-foreground">
                  {(result.duration / 1000).toFixed(2)}s
                </span>
              </div>

              {result.status === 'success' && result.output && (
                <div className="text-muted-foreground truncate">
                  Output: {JSON.stringify(result.output).slice(0, 50)}…
                </div>
              )}

              {result.status === 'failed' && result.error && (
                <div className="text-red-500 truncate">
                  Error: {result.error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
