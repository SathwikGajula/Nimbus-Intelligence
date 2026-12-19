from pathlib import Path
import sys
from functools import lru_cache

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from config import CHROMA_DIR, COLLECTION, FETCH_K
from embeddings import get_embedding_model
from langchain_chroma import Chroma
from langchain_core.runnables import RunnableLambda
from sentence_transformers import CrossEncoder

# Existing distance filtering configuration
DISTANCE_THRESHOLD = 0.8
RELEVANCE_THRESHOLD = 3.0

# Cross-Encoder configuration
RERANKER_MODEL = "cross-encoder/ms-marco-MiniLM-L-6-v2"
CANDIDATE_K = 10
RERANK_TOP_K = 4

_reranker = None


@lru_cache(maxsize=1)
def get_vector_store():
    """Initialize the Chroma vector store once and reuse it."""

    print("Initializing Chroma vector store...")

    embedding_model = get_embedding_model()

    return Chroma(
        collection_name=COLLECTION,
        embedding_function=embedding_model,
        persist_directory=str(CHROMA_DIR),
    )


def retrieve_documents(question: str):
    """Existing similarity retrieval with distance filtering."""

    vector_store = get_vector_store()

    results = vector_store.similarity_search_with_score(
        query=question,
        k=FETCH_K,
    )

    filtered_documents = []

    for document, distance in results:
        if distance <= DISTANCE_THRESHOLD:
            filtered_documents.append(document)

    return filtered_documents


def get_reranker():
    """Load the Cross-Encoder model once and reuse it."""

    global _reranker

    if _reranker is None:
        _reranker = CrossEncoder(RERANKER_MODEL)

    return _reranker


def rerank_with_scores(question: str):
    """Retrieve, score and return ranked documents with scores."""

    vector_store = get_vector_store()

    candidate_documents = vector_store.similarity_search(
        query=question,
        k=CANDIDATE_K,
    )

    if not candidate_documents:
        return []

    pairs = [(question, document.page_content) for document in candidate_documents]

    reranker = get_reranker()
    scores = reranker.predict(pairs)

    ranked_results = sorted(
        zip(candidate_documents, scores),
        key=lambda item: float(item[1]),
        reverse=True,
    )

    return [(document, float(score)) for document, score in ranked_results]


def rerank_documents(question: str):
    """
    Retrieve and rerank documents.
    Return only documents above the relevance threshold.
    """
    ranked_results = rerank_with_scores(question)

    relevant_documents = [
        document for document, score in ranked_results if score >= RELEVANCE_THRESHOLD
    ]

    return relevant_documents[:RERANK_TOP_K]


def get_retriever():
    """Return the existing distance-filtered retriever."""

    return RunnableLambda(retrieve_documents)


def get_reranked_retriever():
    """Return the Cross-Encoder reranking retriever."""

    return RunnableLambda(rerank_documents)
