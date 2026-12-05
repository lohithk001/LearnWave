import { NextRequest, NextResponse } from 'next/server'
import { authenticateAIRequest, buildAIErrorResponse, generateAIResponse } from '@/backend/lib/ai-route-utils'

const EXPLANATION_STYLE_PROMPTS: Record<string, string> = {
  simple: 'Explain this intuitively in plain language with everyday analogies and minimal jargon.',
  'step-by-step': 'Break down the problem or concept into clear numbered steps, explaining why each step follows.',
  examples: 'Explain the concept thoroughly with concrete worked examples and edge cases.',
  detailed: 'Provide an in-depth university-level breakdown covering intuition, formal mechanics, and exam tips.',
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateAIRequest(request)
    if (auth.errorResponse) return auth.errorResponse

    const { problem, type = 'detailed', subject } = await request.json()
    if (!problem?.trim()) {
      return NextResponse.json({ error: 'Problem or concept is required' }, { status: 400 })
    }

    const stylePrompt = EXPLANATION_STYLE_PROMPTS[type] || EXPLANATION_STYLE_PROMPTS.detailed
    const subjectLine = subject ? ` (Subject: ${subject})` : ''

    const response = await generateAIResponse(
      [
        {
          role: 'system',
          content:
            'You are an expert engineering professor teaching VTU students. Structure explanations clearly using Markdown.',
        },
        {
          role: 'user',
          content: `Explain the following problem or concept for a VTU student${subjectLine}.\n${stylePrompt}\n\nTopic / Problem:\n"""\n${problem}\n"""`,
        },
      ],
      { temperature: 0.6, max_tokens: 1600 }
    )

    return NextResponse.json({ explanation: response })
  } catch (error) {
    return buildAIErrorResponse(error, 'Failed to generate explanation')
  }
}
