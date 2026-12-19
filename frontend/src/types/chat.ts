
export type ChatStatus =
  | 'answered'
  | 'fallback'
  | 'invalid_input'
  | 'technical_error'

export interface ChatRequest {
  question: string
}

export interface ChatResponse {
  success: boolean
  status: ChatStatus
  answer: string
  sources: string[]
  answer_is_valid: boolean
  retry_count: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  response?: ChatResponse
  latencyMs?: number
  isError?: boolean
}
