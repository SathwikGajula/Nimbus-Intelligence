from pydantic import BaseModel, Field


class KnowledgeDocument(BaseModel):

    id: str
    title: str
    filename: str
    file_type: str
    extension: str
    size_bytes: int = Field(ge=0)
    updated_at: str
    chunk_count: int = Field(ge=0)
    is_indexed: bool


class KnowledgeOverview(BaseModel):

    total_documents: int = Field(ge=0)
    indexed_documents: int = Field(ge=0)
    total_chunks: int = Field(ge=0)
    vector_dimensions: int = Field(ge=0)
    collection_name: str
    documents: list[KnowledgeDocument]


class KnowledgeChunk(BaseModel):

    id: str
    content: str
    character_count: int = Field(ge=0)
    source: str


class KnowledgeDocumentDetails(KnowledgeDocument):

    chunks: list[KnowledgeChunk]
