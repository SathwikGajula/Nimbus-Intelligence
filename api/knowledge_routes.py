import sys

from pathlib import Path

from fastapi import APIRouter, HTTPException

from api.knowledge_schemas import (
    KnowledgeOverview,
    KnowledgeDocumentDetails,
)


PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = PROJECT_DIR / "src"

if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))


from knowledge_service import (
    get_knowledge_overview,
    get_document_details,
)

from logger import get_logger


logger = get_logger()

router = APIRouter(
    prefix="/api/v1/knowledge",
    tags=["Knowledge Library"],
)


@router.get(
    "",
    response_model=KnowledgeOverview,
    summary="Get knowledge base overview",
)
def knowledge_overview():

    try:

        return get_knowledge_overview()

    except Exception as error:

        logger.error(
            "Knowledge overview failed. Error type: %s",
            type(error).__name__,
        )

        raise HTTPException(
            status_code=503,
            detail="Knowledge library is temporarily unavailable.",
        ) from error


@router.get(
    "/{document_id}",
    response_model=KnowledgeDocumentDetails,
    summary="Get document details and indexed chunks",
)
def knowledge_document(document_id: str):

    try:

        document = get_document_details(
            document_id
        )

    except Exception as error:

        logger.error(
            "Knowledge document request failed. "
            "Error type: %s",
            type(error).__name__,
        )

        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve document details.",
        ) from error

    if document is None:

        raise HTTPException(
            status_code=404,
            detail="Knowledge document not found.",
        )

    return document
