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

    // In a real implementation, you would:
    // 1. Upload to Transloadit
    // 2. Get the URL back
    // For now, we'll simulate this with a placeholder

    // Simulated upload (replace with actual Transloadit integration)
    const transloaditFormData = new FormData()
    transloaditFormData.append('file', file)

    // Placeholder URL - in production this would be the Transloadit URL
    const url = `https://cdn.transloadit.com/temp/${userId}/${file.name}`

    // TODO: Actual Transloadit integration
    // const response = await fetch('https://api2.transloadit.com/assemblies', {
    //   method: 'POST',
    //   body: transloaditFormData,
    // })
    // const data = await response.json()
    // const url = data.results.image[0].url

    return NextResponse.json({ url, filename: file.name })
  } catch (error) {
    console.error('Error uploading image:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}