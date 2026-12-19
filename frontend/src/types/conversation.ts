import type { ChatMessage } from './chat'

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}

export interface ConversationStore {
  version: 1
  activeConversationId: string | null
  conversations: Conversation[]
}
