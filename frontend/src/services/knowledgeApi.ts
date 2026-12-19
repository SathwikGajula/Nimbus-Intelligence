
import type {
  KnowledgeOverview,
  KnowledgeDocumentDetails,
} from '../types/knowledge'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

const KNOWLEDGE_ENDPOINT =
  `${API_BASE_URL}/api/v1/knowledge`

async function fetchKnowledge<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',

    headers: {
      Accept: 'application/json',
    },

    signal,
  })

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => null)

    throw new Error(
      typeof error?.detail === 'string'
        ? error.detail
        : `Knowledge request failed (${response.status}).`,
    )
  }

  return (await response.json()) as T
}

export function getKnowledgeOverview(
  signal?: AbortSignal,
): Promise<KnowledgeOverview> {
  return fetchKnowledge<KnowledgeOverview>(
    KNOWLEDGE_ENDPOINT,
    signal,
  )
}

export function getKnowledgeDocument(
  documentId: string,
  signal?: AbortSignal,
): Promise<KnowledgeDocumentDetails> {
  return fetchKnowledge<KnowledgeDocumentDetails>(
    `${KNOWLEDGE_ENDPOINT}/${encodeURIComponent(documentId)}`,
    signal,
  )
}
