import sys
import hashlib
from pathlib import Path

from langchain_chroma import Chroma

SRC_DIR = Path(__file__).resolve().parent
PROJECT_DIR = SRC_DIR.parent
DATA_DIR = PROJECT_DIR / "data"

sys.path.insert(0, str(SRC_DIR))

from config import CHROMA_DIR, COLLECTION
from loaders import load_file
from chunking import split_documents
from embeddings import get_embedding_model


def load_all_documents():
    """Load every supported file from the data directory."""

    documents = []

    for file_path in sorted(DATA_DIR.iterdir()):

        if not file_path.is_file():
            continue

        suffix = file_path.suffix.lower()

        if suffix not in {
            ".md", ".pdf", ".docx", ".html", ".csv", ".png"
        }:
            continue

        loaded_documents = load_file(file_path)

        for index, document in enumerate(loaded_documents):
            document.metadata.update({
                "source": file_path.name,
                "file_type": suffix,
                "document_index": index,
            })

        documents.extend(loaded_documents)

    return documents


def create_chunk_ids(chunks):
    """Generate stable IDs to avoid duplicate records on reruns."""

    ids = []

    for chunk in chunks:
        source = chunk.metadata.get("source", "unknown")
        content = chunk.page_content

        unique_text = f"{source}|{content}"

        chunk_id = hashlib.sha256(
            unique_text.encode("utf-8")
        ).hexdigest()

        ids.append(chunk_id)

    return ids


def ingest_documents():
    """Load, chunk, embed and store documents in ChromaDB."""

    print("\nHR ASSISTANCE - CHROMADB INGESTION")
    print("=" * 50)

    # 1. Load documents
    documents = load_all_documents()

    print("Original documents:", len(documents))

    # 2. Create chunks
    chunks = split_documents(documents)

    print("Total chunks:", len(chunks))

    # 3. Initialize embedding model
    print("\nLoading embedding model...")

    embedding_model = get_embedding_model()

    # 4. Connect to ChromaDB
    print("\nConnecting to ChromaDB...")

    vector_store = Chroma(
        collection_name=COLLECTION,
        embedding_function=embedding_model,
        persist_directory=str(CHROMA_DIR),
    )

    # 5. Store chunks and their embeddings
    print("Storing documents and embeddings...")

    ids = create_chunk_ids(chunks)

    vector_store.add_documents(
        documents=chunks,
        ids=ids,
    )

    # 6. Verify storage
    collection_count = vector_store._collection.count()

    print("\nINGESTION RESULTS")
    print("-" * 50)
    print("Collection:", COLLECTION)
    print("Stored records:", collection_count)
    print("Database location:", CHROMA_DIR)

    return vector_store


if __name__ == "__main__":
    ingest_documents()
