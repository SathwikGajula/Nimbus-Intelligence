from pathlib import Path
from collections import Counter
from datetime import datetime, timezone
import chromadb
from config import CHROMA_DIR, COLLECTION
from logger import get_logger


logger = get_logger()

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"

SUPPORTED_EXTENSIONS = {
    ".pdf": "PDF",
    ".md": "Markdown",
    ".docx": "Word",
    ".csv": "CSV",
    ".html": "HTML",
    ".png": "Image",
}

DOCUMENT_TITLES = {
    "hr_policy.md": "Employee Handbook",
    "benefits.pdf": "Employee Benefits",
    "it_guide.docx": "IT Support Guide",
    "faq.csv": "Frequently Asked Questions",
    "holidays.html": "Holiday Calendar",
    "leave_chart.png": "Leave Analytics",
}


def get_knowledge_collection():
    """Connect to the existing ChromaDB collection."""

    client = chromadb.PersistentClient(
        path=str(CHROMA_DIR)
    )

    return client.get_collection(
        name=COLLECTION
    )


def get_source_name(metadata: dict) -> str:
    """Extract a filename from document metadata."""

    source = str(metadata.get("source") or "")

    return source.replace("\\", "/").split("/")[-1]


def get_knowledge_overview() -> dict:
    """Return source files and vector database statistics."""

    logger.info("Retrieving knowledge base overview.")

    collection = get_knowledge_collection()

    indexed_data = collection.get(
        include=["metadatas"]
    )

    metadatas = indexed_data.get("metadatas") or []

    chunk_counts = Counter(
        get_source_name(metadata or {})
        for metadata in metadatas
    )

    documents = []

    for file_path in sorted(DATA_DIR.iterdir()):

        if not file_path.is_file():
            continue

        extension = file_path.suffix.lower()

        if extension not in SUPPORTED_EXTENSIONS:
            continue

        file_name = file_path.name
        file_stats = file_path.stat()

        chunk_count = chunk_counts.get(
            file_name, 0
        )

        documents.append({
            "id": file_name,

            "title": DOCUMENT_TITLES.get(
                file_name,
                file_path.stem.replace("_", " ").title()
            ),

            "filename": file_name,

            "file_type": SUPPORTED_EXTENSIONS[
                extension
            ],

            "extension": extension,

            "size_bytes": file_stats.st_size,

            "updated_at": datetime.fromtimestamp(
                file_stats.st_mtime,
                tz=timezone.utc
            ).isoformat(),

            "chunk_count": chunk_count,

            "is_indexed": chunk_count > 0,
        })

    sample = collection.get(
        limit=1,
        include=["embeddings"]
    )

    embeddings = sample.get("embeddings")

    vector_dimensions = (
        len(embeddings[0])
        if embeddings is not None
        and len(embeddings) > 0
        else 0
    )

    overview = {
        "total_documents": len(documents),

        "indexed_documents": sum(
            document["is_indexed"]
            for document in documents
        ),

        "total_chunks": len(indexed_data["ids"]),

        "vector_dimensions": vector_dimensions,

        "collection_name": COLLECTION,

        "documents": documents,
    }

    logger.info(
        "Knowledge overview loaded. "
        "Documents: %s, Chunks: %s",
        overview["total_documents"],
        overview["total_chunks"],
    )

    return overview


def get_document_details(
    document_id: str
) -> dict | None:
    """Return document metadata and its indexed chunks."""

    logger.info("Retrieving knowledge document details.")

    overview = get_knowledge_overview()

    document = next(
        (
            item
            for item in overview["documents"]
            if item["id"] == document_id
        ),
        None,
    )

    if document is None:
        logger.warning("Knowledge document not found.")
        return None

    collection = get_knowledge_collection()

    indexed_data = collection.get(
        include=["documents", "metadatas"]
    )

    ids = indexed_data["ids"]

    contents = indexed_data.get("documents") or []

    metadatas = indexed_data.get("metadatas") or []

    chunks = []

    for chunk_id, content, metadata in zip(
        ids,
        contents,
        metadatas,
        strict=True,
    ):

        metadata = metadata or {}

        source = get_source_name(metadata)

        if source != document["filename"]:
            continue

        content = content or ""

        chunks.append({
            "id": chunk_id,

            "content": content,

            "character_count": len(content),

            "source": source,
        })

    logger.info(
        "Document details loaded. Chunks: %s",
        len(chunks),
    )

    return {
        **document,
        "chunks": chunks,
    }
