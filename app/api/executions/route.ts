//export const runtime = "nodejs"
import { auth } from '@clerk/nextjs/server'  // Fix import path
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const executions = await prisma.execution.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      take: 50, // Limit to last 50 executions
    })

    return NextResponse.json({ executions })
  } catch (error) {
    console.error('Error fetching executions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch executions' },
      { status: 500 }
    )
  }
}