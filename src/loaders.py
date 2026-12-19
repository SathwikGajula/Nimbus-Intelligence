import csv
from pathlib import Path

from bs4 import BeautifulSoup
from docx import Document as Docx
from langchain_core.documents import Document
from langchain_pymupdf4llm import PyMuPDF4LLMLoader


def load_md(path: Path) -> list[Document]:
    """Load Markdown files."""
    text = path.read_text(encoding="utf-8")

    return [
        Document(
            page_content=text
        )
    ]


def load_pdf(path: Path) -> list[Document]:
    """Load PDF files, returning one Document per page."""
    loader = PyMuPDF4LLMLoader(str(path))

    return loader.load()


def load_docx(path: Path) -> list[Document]:
    """Load Word documents."""
    doc = Docx(path)

    text = "\n".join(
        paragraph.text
        for paragraph in doc.paragraphs
        if paragraph.text.strip()
    )

    return [
        Document(
            page_content=text
        )
    ]


def load_html(path: Path) -> list[Document]:
    """Extract readable text from HTML files."""
    html_content = path.read_text(encoding="utf-8")

    soup = BeautifulSoup(html_content, "html.parser")

    text = soup.get_text(" ", strip=True)

    return [
        Document(
            page_content=text
        )
    ]


def load_csv(path: Path) -> list[Document]:
    """Load CSV files, creating one Document per row."""
    documents = []

    with path.open(
        mode="r",
        encoding="utf-8-sig",
        newline=""
    ) as file:

        reader = csv.DictReader(file)

        for row in reader:
            question = row.get("question", "")
            answer = row.get("answer", "")

            content = (
                f"Q: {question}\n"
                f"A: {answer}"
            )

            documents.append(
                Document(
                    page_content=content
                )
            )

    return documents


def load_image(path: Path) -> list[Document]:
    """Convert an image into searchable text using a vision model."""

    # We'll implement multimodal.py in the next step.
    from multimodal import describe_image

    description = describe_image(path)

    return [
        Document(
            page_content=description
        )
    ]


# File extension -> corresponding loader
LOADERS = {
    ".md": load_md,
    ".pdf": load_pdf,
    ".docx": load_docx,
    ".html": load_html,
    ".csv": load_csv,
    ".png": load_image,
}


def load_file(path: Path) -> list[Document]:
    """Load a file based on its extension."""

    loader = LOADERS.get(path.suffix.lower())

    if loader is None:
        raise ValueError(
            f"Unsupported file type: {path.suffix}"
        )

    return loader(path)
