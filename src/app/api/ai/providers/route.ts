import { NextResponse } from 'next/server'

export async function GET() {
  try {
<<<<<<< HEAD
    const { aiManager } = await import('@/lib/ai-config')
=======
    const { aiManager } = await import('@/backend/lib/ai-config')
>>>>>>> 382a4c9 (feat: restructure frontend/backend, redesign landing page and auth experience)
    
    const providers = aiManager.getAvailableProviders()
    const currentProvider = aiManager.getCurrentProvider()

    return NextResponse.json({
      providers,
      currentProvider,
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('AI Providers API Error:', error)
    
    return NextResponse.json(
      { 
        error: 'Failed to get AI providers',
        message: error.message || 'An unexpected error occurred'
      },
      { status: 500 }
    )
  }
}
