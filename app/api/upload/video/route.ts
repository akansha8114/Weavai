import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Simulated upload (replace with actual Transloadit integration)
    const url = `https://cdn.transloadit.com/temp/${userId}/${file.name}`

    // TODO: Actual Transloadit integration for video
    // const transloaditFormData = new FormData()
    // transloaditFormData.append('file', file)
    // const response = await fetch('https://api2.transloadit.com/assemblies', {
    //   method: 'POST',
    //   body: transloaditFormData,
    // })

    return NextResponse.json({ url, filename: file.name })
  } catch (error) {
    console.error('Error uploading video:', error)
    return NextResponse.json(
      { error: 'Failed to upload video' },
      { status: 500 }
    )
  }
}