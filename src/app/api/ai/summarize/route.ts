import { NextRequest, NextResponse } from 'next/server'
import { authenticateAIRequest, buildAIErrorResponse, generateAIResponse } from '@/backend/lib/ai-route-utils'

const LENGTH_INSTRUCTIONS: Record<string, string> = {
  short: 'Create a tight, high-yield exam cheat-sheet summary in 4-6 concise bullet points.',
  long: 'Create a comprehensive revision summary with section headings, definitions, key points, and examples.',
  medium: 'Create a balanced structured summary with core takeaways, key terms, and bullet points.',
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateAIRequest(request)
    if (auth.errorResponse) return auth.errorResponse

    const { text, length = 'medium', subject } = await request.json()
    if (!text?.trim()) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 })
    }

    const lengthInstruction = LENGTH_INSTRUCTIONS[length] || LENGTH_INSTRUCTIONS.medium
    const subjectLine = subject ? ` for ${subject}` : ''

    const response = await generateAIResponse(
      [
        {
          role: 'system',
          content:
            'You are an expert academic summarizer for VTU engineering students. Use clean Markdown headings, bold key terminology, and structured bullets.',
        },
        {
          role: 'user',
          content: `Summarize the following study notes${subjectLine}. ${lengthInstruction}\n\nNotes:\n"""\n${text}\n"""`,
        },
      ],
      { temperature: 0.5, max_tokens: 1400 }
    )

    return NextResponse.json({ summary: response })
  } catch (error) {
    return buildAIErrorResponse(error, 'Failed to generate summary')
  }
}
