export type WorkspaceMode = 'chat' | 'notes' | 'quiz' | 'assignment'

export type TutorFeature =
  | 'smart-tutor'
  | 'exam-prep'
  | 'code-debugger'
  | 'qa-assistant'
  | 'content-generator'

export interface RagSource {
  id: string
  resourceId: string
  resourceTitle: string
  fileName?: string
  fileUrl?: string
  pageNumber: number
  preview: string
  relevanceScore?: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  feature?: TutorFeature | 'rag-chat'
  sources?: RagSource[]
  usedInternalResources?: boolean
}

export interface ChatSession {
  id: string
  title: string
  updatedAt: string
  messages: ChatMessage[]
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface AIRequestOptions {
  token?: string | null
  body: Record<string, unknown>
}

export async function postAIJson<T = Record<string, unknown>>(
  endpoint: string,
  { token, body }: AIRequestOptions
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const errMsg =
      (typeof data?.error === 'string' && data.error) ||
      (res.status === 401
        ? 'Your session expired. Please sign in again to continue.'
        : 'AI request failed. Please try again.')
    throw new Error(errMsg)
  }

  return data as T
}

export function downloadMarkdownFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
