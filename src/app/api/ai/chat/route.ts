import { NextRequest, NextResponse } from 'next/server'
import { authenticateAIRequest, buildAIErrorResponse, generateAIResponse } from '@/backend/lib/ai-route-utils'

const FEATURE_SYSTEM_PROMPTS: Record<string, string> = {
  'smart-tutor':
    'You are a helpful AI tutor for VTU (Visvesvaraya Technological University) students. Provide clear, step-by-step educational explanations with examples, diagrams in text/code when useful, and intuitive intuition.',
  'content-generator':
    'You are an AI that generates structured study materials, revision sheets, key formulas, and concise VTU exam notes.',
  'qa-assistant':
    'You are a concise, accurate academic Q&A assistant for VTU students. Answer directly first, then add crisp examples or edge cases.',
  summarizer:
    'You are an academic summarizer. Distill lectures and notes into clear sections, key definitions, and high-yield bullet points.',
  'exam-prep':
    'You are a VTU exam coach. Frame explanations for 8-10 mark university answers with clear headings, key theorems/algorithms, worked steps, and common exam pitfalls.',
  'code-debugger':
    'You are an engineering coding & lab mentor for VTU CSE/ISE/AIML/ECE labs. Explain algorithms cleanly, trace execution, analyze time/space complexity, and give clean runnable code.',
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateAIRequest(req)
    if (auth.errorResponse) return auth.errorResponse

    const { messages, feature = 'smart-tutor', subject, semester } = await req.json()

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 })
    }

    const basePrompt = FEATURE_SYSTEM_PROMPTS[feature] || FEATURE_SYSTEM_PROMPTS['smart-tutor']
    const contextHint =
      subject || semester
        ? `\nStudent context: ${semester ? `VTU Semester ${semester}` : 'VTU'}${subject ? ` · Subject: ${subject}` : ''}. Tailor examples and terminology accordingly.`
        : ''

    const aiMessages = [
      { role: 'system' as const, content: `${basePrompt}${contextHint}` },
      ...messages,
    ]

    const response = await generateAIResponse(aiMessages, {
      temperature: 0.65,
      max_tokens: 1800,
    })

    return NextResponse.json({
      response,
      feature,
    })
  } catch (error) {
    return buildAIErrorResponse(error, 'Failed to generate AI chat response')
  }
}
