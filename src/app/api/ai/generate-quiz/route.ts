import { NextRequest, NextResponse } from 'next/server'
import {
  authenticateAIRequest,
  buildAIErrorResponse,
  generateAIResponse,
  parseQuizQuestionsJson,
} from '@/backend/lib/ai-route-utils'

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateAIRequest(request)
    if (auth.errorResponse) return auth.errorResponse

    const { topic, difficulty = 'medium', questionCount = 5, subject } = await request.json()

    if (!topic?.trim()) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 })
    }

    const count = Math.min(Math.max(Number(questionCount) || 5, 1), 15)
    const difficultyLevel =
      difficulty === 'easy' ? 'foundational' : difficulty === 'hard' ? 'advanced exam-level' : 'intermediate'

    const prompt = `Generate ${count} multiple-choice practice questions for VTU engineering students on "${topic}"${
      subject ? ` (Subject: ${subject})` : ''
    } at a ${difficultyLevel} level.

Return ONLY a valid JSON array (no markdown fences, no commentary) with this exact shape:
[
  {
    "question": "Clear unambiguous question statement",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Concise explanation of why the correct option is right"
  }
]`

    const raw = await generateAIResponse(
      [
        {
          role: 'system',
          content:
            'You are a VTU assessment author. Respond strictly with valid JSON matching the requested schema.',
        },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.55, max_tokens: 2400 }
    )

    const questions = parseQuizQuestionsJson(raw)
    return NextResponse.json({ questions })
  } catch (error) {
    return buildAIErrorResponse(error, 'Failed to generate quiz')
  }
}
