
export interface KnowledgeDocument {
  id: string
  title: string
  filename: string
  file_type: string
  extension: string
  size_bytes: number
  updated_at: string
  chunk_count: number
  is_indexed: boolean
}

export interface KnowledgeOverview {
  total_documents: number
  indexed_documents: number
  total_chunks: number
  vector_dimensions: number
  collection_name: string
  documents: KnowledgeDocument[]
}

export interface KnowledgeChunk {
  id: string
  content: string
  character_count: number
  source: string
}

export interface KnowledgeDocumentDetails
  extends KnowledgeDocument {
  chunks: KnowledgeChunk[]
}

export type KnowledgeView = 'grid' | 'list'
