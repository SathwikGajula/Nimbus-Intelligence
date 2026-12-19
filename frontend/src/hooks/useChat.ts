
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { toast } from 'sonner'

import { askHR } from '../services/hrApi'

import {
  loadConversationStore,
  saveConversationStore,
  generateConversationTitle,
} from '../services/conversationStorage'

import type { ChatMessage } from '../types/chat'

import type {
  Conversation,
  ConversationStore,
} from '../types/conversation'

export function useChat() {
  const [store, setStore] =
    useState<ConversationStore>(
      loadConversationStore,
    )

  const [isLoading, setIsLoading] =
    useState(false)

  const activeRequest =
    useRef<AbortController | null>(null)

  const storageWarningShown = useRef(false)

  const activeConversation =
    store.conversations.find(
      (item) =>
        item.id === store.activeConversationId,
    )

  const messages =
    activeConversation?.messages ?? []

  const conversations = [...store.conversations]
    .sort(
      (a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
    )


  // Persist every conversation change.

  useEffect(() => {
    const saved = saveConversationStore(store)

    if (!saved && !storageWarningShown.current) {
      storageWarningShown.current = true

      toast.error(
        'History could not be saved on this device.',
      )
    }

    if (saved) {
      storageWarningShown.current = false
    }
  }, [store])


  // Cancel the current frontend request.

  const cancelRequest = useCallback(() => {
    const controller = activeRequest.current

    activeRequest.current = null

    controller?.abort()

    setIsLoading(false)
  }, [])


  // Append a message to its original conversation.

  const appendMessage = useCallback(
    (
      conversationId: string,
      message: ChatMessage,
    ) => {
      setStore((previous) => ({
        ...previous,

        conversations: previous.conversations.map(
          (conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,

                  updatedAt:
                    new Date().toISOString(),

                  messages: [
                    ...conversation.messages,
                    message,
                  ],
                }
              : conversation,
        ),
      }))
    },
    [],
  )


  // Send a real question to FastAPI.

  const sendMessage = useCallback(
    async (question: string) => {
      const cleanQuestion = question.trim()

      if (
        !cleanQuestion ||
        cleanQuestion.length > 2000 ||
        activeRequest.current
      ) {
        return
      }

      const controller = new AbortController()

      activeRequest.current = controller

      const conversationId =
        store.activeConversationId ??
        crypto.randomUUID()

      const now = new Date().toISOString()

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: cleanQuestion,
        createdAt: now,
      }


      // Create a conversation only when
      // the first question is submitted.

      setStore((previous) => {
        const exists = previous.conversations.some(
          (item) => item.id === conversationId,
        )

        if (exists) {
          return {
            ...previous,

            activeConversationId: conversationId,

            conversations: previous.conversations.map(
              (item) =>
                item.id === conversationId
                  ? {
                      ...item,
                      updatedAt: now,
                      messages: [
                        ...item.messages,
                        userMessage,
                      ],
                    }
                  : item,
            ),
          }
        }

        const conversation: Conversation = {
          id: conversationId,

          title: generateConversationTitle(
            cleanQuestion,
          ),

          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        }

        return {
          ...previous,

          activeConversationId: conversationId,

          conversations: [
            conversation,
            ...previous.conversations,
          ],
        }
      })

      setIsLoading(true)

      const startedAt = performance.now()

      const timeout = window.setTimeout(() => {
        controller.abort('timeout')
      }, 120_000)

      try {
        const response = await askHR(
          cleanQuestion,
          controller.signal,
        )

        if (
          activeRequest.current !== controller
        ) {
          return
        }

        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),

          role: 'assistant',

          content: response.answer,

          createdAt: new Date().toISOString(),

          response,

          latencyMs: Math.round(
            performance.now() - startedAt,
          ),

          isError: !response.success,
        }

        appendMessage(
          conversationId,
          assistantMessage,
        )

      } catch (error) {
        if (
          activeRequest.current !== controller
        ) {
          return
        }

        const errorMessage: ChatMessage = {
          id: crypto.randomUUID(),

          role: 'assistant',

          content: controller.signal.aborted
            ? 'This request took too long. Please try again.'
            : error instanceof TypeError
              ? 'Unable to connect to Nimbus. Please check that the backend server is running.'
              : error instanceof Error
                ? error.message
                : 'Something went wrong. Please try again.',

          createdAt: new Date().toISOString(),

          isError: true,
        }

        appendMessage(
          conversationId,
          errorMessage,
        )

      } finally {
        window.clearTimeout(timeout)

        if (
          activeRequest.current === controller
        ) {
          activeRequest.current = null

          setIsLoading(false)
        }
      }
    },
    [
      store.activeConversationId,
      appendMessage,
    ],
  )


  // Start a new conversation without
  // deleting the previous conversation.

  const resetChat = useCallback(() => {
    cancelRequest()

    setStore((previous) => ({
      ...previous,
      activeConversationId: null,
    }))
  }, [cancelRequest])


  // Restore a saved conversation.

  const selectConversation = useCallback(
    (id: string) => {
      cancelRequest()

      setStore((previous) => {
        const exists = previous.conversations.some(
          (item) => item.id === id,
        )

        if (!exists) return previous

        return {
          ...previous,
          activeConversationId: id,
        }
      })
    },
    [cancelRequest],
  )


  // Rename a saved conversation.

  const renameConversation = useCallback(
    (id: string, title: string) => {
      const cleanTitle = title.trim().slice(0, 100)

      if (!cleanTitle) return

      setStore((previous) => ({
        ...previous,

        conversations: previous.conversations.map(
          (item) =>
            item.id === id
              ? {
                  ...item,
                  title: cleanTitle,
                }
              : item,
        ),
      }))
    },
    [],
  )


  // Delete a conversation.

  const deleteConversation = useCallback(
    (id: string) => {
      if (store.activeConversationId === id) {
        cancelRequest()
      }

      setStore((previous) => ({
        ...previous,

        activeConversationId:
          previous.activeConversationId === id
            ? null
            : previous.activeConversationId,

        conversations:
          previous.conversations.filter(
            (item) => item.id !== id,
          ),
      }))
    },
    [
      store.activeConversationId,
      cancelRequest,
    ],
  )


  // Clean up when the workspace unmounts.

  useEffect(() => {
    return () => {
      const controller = activeRequest.current

      activeRequest.current = null

      controller?.abort()
    }
  }, [])

  return {
    messages,
    conversations,
    activeConversation,
    activeConversationId:
      store.activeConversationId,
    isLoading,
    sendMessage,
    resetChat,
    selectConversation,
    renameConversation,
    deleteConversation,
  }
}
