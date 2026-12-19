
import { useEffect, useState } from 'react'

import { getKnowledgeDocument } from '../services/knowledgeApi'

import type {
  KnowledgeDocumentDetails,
} from '../types/knowledge'

interface DocumentState {
  documentId: string
  document: KnowledgeDocumentDetails | null
  error: string | null
}

export function useDocumentDetails(
  documentId: string | null,
) {
  const [result, setResult] =
    useState<DocumentState | null>(null)

  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!documentId) return

    const controller = new AbortController()

    let active = true

    const timeout = window.setTimeout(() => {
      controller.abort('timeout')
    }, 30_000)

    async function loadDocument(id: string) {
      try {
        const document = await getKnowledgeDocument(
          id,
          controller.signal,
        )

        if (!active) return

        setResult({
          documentId: id,
          document,
          error: null,
        })
      } catch (error) {
        if (!active) return

        setResult({
          documentId: id,
          document: null,
          error: controller.signal.aborted
            ? 'Document request timed out.'
            : error instanceof Error
              ? error.message
              : 'Unable to retrieve document details.',
        })
      } finally {
        window.clearTimeout(timeout)
      }
    }

    void loadDocument(documentId)

    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [documentId, version])

  const current =
    result?.documentId === documentId
      ? result
      : null

  function retry() {
    setResult(null)
    setVersion((previous) => previous + 1)
  }

  return {
    document: current?.document ?? null,
    error: current?.error ?? null,
    isLoading: Boolean(documentId && !current),
    retry,
  }
}
