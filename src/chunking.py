from langchain_text_splitters import RecursiveCharacterTextSplitter

from config import CHUNK_SIZE, CHUNK_OVERLAP


def create_text_splitter():
    """Create and return a reusable text splitter."""

    return RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", " ", ""],
    )


def split_documents(documents):
    """Split LangChain Documents into smaller chunks."""

    splitter = create_text_splitter()

    chunks = splitter.split_documents(documents)

    return chunks
