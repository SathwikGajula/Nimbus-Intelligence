import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  getKnowledgeOverview,
} from '../services/knowledgeApi'

import type {
  KnowledgeOverview,
} from '../types/knowledge'

export function useKnowledge() {
  const [overview, setOverview] =
    useState<KnowledgeOverview | null>(null)

  const [isLoading, setIsLoading] =
    useState(true)

  const [error, setError] =
    useState<string | null>(null)

  const [requestVersion, setRequestVersion] =
    useState(0)

  const refresh = useCallback(() => {
    setIsLoading(true)
    setError(null)

    setRequestVersion(
      (previous) => previous + 1,
    )
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    let active = true

    const timeout = window.setTimeout(() => {
      controller.abort('timeout')
    }, 30_000)

    async function loadKnowledge() {
      try {
        const result =
          await getKnowledgeOverview(
            controller.signal,
          )

        if (!active) return

        setOverview(result)
        setError(null)

      } catch (error) {
        if (!active) return

        setError(
          controller.signal.aborted
            ? 'The knowledge request timed out. Please try again.'
            : error instanceof TypeError
              ? 'Unable to connect to Nimbus. Please check that the backend is running.'
              : error instanceof Error
                ? error.message
                : 'Unable to load the knowledge library.',
        )

      } finally {
        window.clearTimeout(timeout)

        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadKnowledge()

    return () => {
      active = false

      window.clearTimeout(timeout)

      controller.abort()
    }
  }, [requestVersion])

  return {
    overview,
    isLoading,
    error,
    refresh,
  }
}
