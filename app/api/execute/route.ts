import { auth } from '@clerk/nextjs/server'  // Fix import path
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { executeWorkflow } from '@/lib/execution-engine'

const executeSchema = z.object({
  workflowId: z.string().optional(),
  nodes: z.array(z.any()),
  edges: z.array(z.any()),
  type: z.enum(['full', 'partial', 'single']),
  selectedNodes: z.array(z.string()).optional(),
})

export async function POST(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = executeSchema.parse(body)

    // Create execution record
    const execution = await prisma.execution.create({
      data: {
        workflowId: validated.workflowId || 'temp',
        userId,
        status: 'running',
        type: validated.type,
        nodeResults: [],
        selectedNodes: validated.selectedNodes,
      },
    })

    // Start execution in background
    executeWorkflow({
      executionId: execution.id,
      nodes: validated.nodes,
      edges: validated.edges,
      type: validated.type,
      selectedNodes: validated.selectedNodes,
    }).catch((error) => {
      console.error('Execution failed:', error)
      prisma.execution.update({
        where: { id: execution.id },
        data: {
          status: 'failed',
          error: error.message,
          completedAt: new Date(),
        },
      })
    })

    return NextResponse.json({
      executionId: execution.id,
      status: 'running',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },  // Use 'issues' instead of 'errors'
        { status: 400 }
      )
    }
    console.error('Error starting execution:', error)
    return NextResponse.json(
      { error: 'Failed to start execution' },
      { status: 500 }
    )
  }
}

// GET /api/execute/[id] - Get execution status
export async function GET(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(request.url)
    const id = url.pathname.split('/').pop()

    if (!id) {
      return NextResponse.json({ error: 'Execution ID required' }, { status: 400 })
    }

    const execution = await prisma.execution.findFirst({
      where: {
        id,
        userId,
      },
    })

    if (!execution) {
      return NextResponse.json(
        { error: 'Execution not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ execution })
  } catch (error) {
    console.error('Error fetching execution:', error)
    return NextResponse.json(
      { error: 'Failed to fetch execution' },
      { status: 500 }
    )
  }
}