from functools import lru_cache

from langchain_huggingface import HuggingFaceEmbeddings

from config import EMBED_MODEL


@lru_cache(maxsize=1)
def get_embedding_model():
    """Initialize the embedding model once and reuse it."""

    print("Initializing Hugging Face embedding model...")

    return HuggingFaceEmbeddings(
        model_name=EMBED_MODEL,
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )


def generate_embeddings(texts: list[str]):
    """Convert a list of text strings into numerical vectors."""

    embedding_model = get_embedding_model()

    return embedding_model.embed_documents(texts)
