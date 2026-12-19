
import type {
  Conversation,
  ConversationStore,
} from '../types/conversation'

const STORAGE_KEY = 'nimbus.conversations.v1'

function emptyStore(): ConversationStore {
  return {
    version: 1,
    activeConversationId: null,
    conversations: [],
  }
}

function isConversation(
  value: unknown,
): value is Conversation {
  if (!value || typeof value !== 'object') {
    return false
  }

  const item = value as Partial<Conversation>

  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string' &&
    Array.isArray(item.messages) &&
    item.messages.every((message) =>
      message &&
      typeof message.id === 'string' &&
      typeof message.content === 'string' &&
      typeof message.createdAt === 'string' &&
      ['user', 'assistant'].includes(message.role)
    )
  )
}

export function loadConversationStore(): ConversationStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) return emptyStore()

    const parsed = JSON.parse(raw)

    if (
      parsed?.version !== 1 ||
      !Array.isArray(parsed.conversations)
    ) {
      return emptyStore()
    }

    const conversations: Conversation[] =
      parsed.conversations.filter(isConversation)

    const activeConversationId =
      conversations.some(
        (item) =>
          item.id === parsed.activeConversationId,
      )
        ? parsed.activeConversationId
        : null

    return {
      version: 1,
      activeConversationId,
      conversations,
    }

  } catch {
    return emptyStore()
  }
}

export function saveConversationStore(
  store: ConversationStore,
): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(store),
    )

    return true

  } catch (error) {
    console.error(
      'Unable to save conversation history.',
      error,
    )

    return false
  }
}

export function generateConversationTitle(
  question: string,
): string {
  const cleaned = question
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[?!.]+$/, '')

  if (!cleaned) return 'New conversation'

  const title =
    cleaned.charAt(0).toUpperCase() +
    cleaned.slice(1)

  return title.length > 55
    ? `${title.slice(0, 52).trimEnd()}...`
    : title
}
