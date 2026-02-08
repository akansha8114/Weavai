'use client'

import { memo, useState } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Video as VideoIcon, Upload, X } from 'lucide-react'
import { useWorkflowStore } from '@/lib/store'
import { cn } from '@/lib/utils'

function UploadVideoNode({ id, data }: NodeProps) {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    updateNodeData(id, { status: 'running' })

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload/video', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        updateNodeData(id, {
          value: data.url,
          output: data.url,
          status: 'success',
        })
      } else {
        throw new Error('Upload failed')
      }
    } catch (error) {
      updateNodeData(id, {
        status: 'error',
        error: 'Failed to upload video',
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    updateNodeData(id, {
      value: undefined,
      output: undefined,
      status: 'idle',
    })
  }

  const isRunning = data.status === 'running'
  const hasVideo = data.value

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
          <VideoIcon className="h-4 w-4 text-primary" />
        </div>
        <span className="text-sm font-medium">{data.label}</span>
      </div>

      {/* Content */}
      <div className="p-3 space-y-2">
        {!hasVideo ? (
          <label htmlFor={`file-${id}`} className="block">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-accent cursor-pointer transition-colors">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {isUploading ? 'Uploading...' : 'Click to upload video'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                MP4, MOV, WEBM, MKV
              </p>
            </div>
            <input
              id={`file-${id}`}
              type="file"
              accept="video/mp4,video/mov,video/webm,video/x-matroska"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        ) : (
          <div className="relative">
            <video
              src={data.value}
              controls
              className="w-full h-auto rounded-lg"
            />
            <Button
              size="icon"
              variant="destructive"
              className="absolute top-2 right-2"
              onClick={handleRemove}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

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

export default memo(UploadVideoNode)