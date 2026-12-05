import { NextRequest, NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken, JWTPayload } from '@/backend/lib/auth'
import { aiManager } from '@/backend/lib/ai-config'

/**
 * Verifies the student/user token from either the Authorization header or the session cookie.
 */
export async function authenticateAIRequest(
  request: NextRequest
): Promise<{ payload: JWTPayload; errorResponse?: never } | { payload?: never; errorResponse: NextResponse }> {
  const token = getTokenFromRequest(request)
  if (!token) {
    return {
      errorResponse: NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 }),
    }
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return {
      errorResponse: NextResponse.json({ error: 'Unauthorized: Invalid token' }, { status: 401 }),
    }
  }

  return { payload }
}

/**
 * Generates an AI response using the configured AI manager with consistent error mapping.
 */
export async function generateAIResponse(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options: { temperature?: number; max_tokens?: number } = {}
): Promise<string> {
  if (aiManager.getAvailableProviders().length === 0) {
    throw new AIConfigurationError('AI service is not configured. Please add GEMINI_API_KEY in environment settings.')
  }

  const result = await aiManager.generateWithFallback(messages, options)
  return result.response
}

export class AIConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AIConfigurationError'
  }
}

export function buildAIErrorResponse(error: unknown, fallbackMessage: string): NextResponse {
  if (error instanceof AIConfigurationError) {
    return NextResponse.json({ error: error.message }, { status: 503 })
  }

  const message = error instanceof Error ? error.message : String(error)
  if (message.includes('quota') || message.includes('429')) {
    return NextResponse.json(
      { error: 'AI rate limit reached. Please wait a moment and try again.' },
      { status: 429 }
    )
  }

  console.error(fallbackMessage, error)
  return NextResponse.json({ error: fallbackMessage }, { status: 500 })
}

/**
 * Parses a JSON array returned by an LLM even if wrapped in markdown code fences.
 */
export function parseQuizQuestionsJson(raw: string): Array<{
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}> {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const startIdx = cleaned.indexOf('[')
  const endIdx = cleaned.lastIndexOf(']')
  const slice = startIdx !== -1 && endIdx > startIdx ? cleaned.slice(startIdx, endIdx + 1) : cleaned

  const parsed = JSON.parse(slice)
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Parsed quiz output was not a non-empty array')
  }

  return parsed.map((q: any) => ({
    question: String(q?.question || ''),
    options: Array.isArray(q?.options) ? q.options.slice(0, 4).map(String) : ['Option A', 'Option B', 'Option C', 'Option D'],
    correctAnswer: typeof q?.correctAnswer === 'number' && q.correctAnswer >= 0 && q.correctAnswer <= 3 ? q.correctAnswer : 0,
    explanation: String(q?.explanation || 'Review this concept in your course notes.'),
  }))
}
