import { NextRequest, NextResponse } from 'next/server'
import { authenticateAIRequest, buildAIErrorResponse, generateAIResponse } from '@/backend/lib/ai-route-utils'

const ASSIGNMENT_TYPE_PROMPTS: Record<string, string> = {
  essay: 'Provide a crisp technical essay outline, core arguments, suggested sections, and conclusion points.',
  research: 'Provide literature exploration directions, methodology structure, evaluation criteria, and section plan.',
  presentation: 'Provide a slide-by-slide deck outline (8-10 slides), talking points, and diagram ideas.',
  report: 'Provide an engineering project/lab report structure (Abstract, Problem Statement, Design, Results, Conclusion).',
  'case-study': 'Provide an analytical case-study framework, key engineering trade-offs, and rubric checkpoints.',
  proposal: 'Provide a project proposal outline: Objectives, Scope, Architecture/Methodology, Timeline, and Deliverables.',
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateAIRequest(request)
    if (auth.errorResponse) return auth.errorResponse

    const { topic, type = 'report', subject } = await request.json()
    if (!topic?.trim()) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 })
    }

    const typePrompt = ASSIGNMENT_TYPE_PROMPTS[type] || ASSIGNMENT_TYPE_PROMPTS.report
    const subjectLine = subject ? ` in ${subject}` : ''

    const response = await generateAIResponse(
      [
        {
          role: 'system',
          content:
            'You are an academic mentor for VTU students. Provide structured scaffolding, key concepts to research, and quality checklists while encouraging original student work.',
        },
        {
          role: 'user',
          content: `Help a VTU student plan their ${type} assignment on "${topic}"${subjectLine}.\n${typePrompt}\n\nInclude:\n1. Recommended structure/outline\n2. Core concepts & formulas/algorithms to cover\n3. Implementation or diagram suggestions\n4. Viva / evaluation checklist & common mistakes to avoid.`,
        },
      ],
      { temperature: 0.65, max_tokens: 1800 }
    )

    return NextResponse.json({ help: response })
  } catch (error) {
    return buildAIErrorResponse(error, 'Failed to generate assignment help')
  }
}
