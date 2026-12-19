import type {
  ChatRequest,
  ChatResponse,
} from '../types/chat'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

const CHAT_ENDPOINT = `${API_BASE_URL}/api/v1/chat`

function isChatResponse(
  data: unknown,
): data is ChatResponse {
  if (!data || typeof data !== 'object') {
    return false
  }

  const response = data as Partial<ChatResponse>

  return (
    typeof response.success === 'boolean' &&
    typeof response.answer === 'string' &&
    typeof response.answer_is_valid === 'boolean' &&
    typeof response.retry_count === 'number' &&
    Array.isArray(response.sources) &&
    response.sources.every(
      (source) => typeof source === 'string',
    ) &&
    [
      'answered',
      'fallback',
      'invalid_input',
      'technical_error',
    ].includes(response.status ?? '')
  )
}

export async function askHR(
  question: string,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const payload: ChatRequest = {
    question: question.trim(),
  }

  const response = await fetch(CHAT_ENDPOINT, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
    },

    body: JSON.stringify(payload),

    signal,
  })

  const data: unknown = await response
    .json()
    .catch(() => null)

  if (isChatResponse(data)) {
    return data
  }

  if (response.status === 422) {
    throw new Error(
      'Please enter a valid question of up to 2000 characters.',
    )
  }

  if (!response.ok) {
    throw new Error(
      `The server returned an error (${response.status}). Please try again.`,
    )
  }

  throw new Error(
    'Nimbus received an unexpected response.',
  )
}
