import sys
from pathlib import Path
from fastapi import APIRouter, Response
from api.schemas import ChatRequest, ChatResponse


# Resolve project paths
PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = PROJECT_DIR / "src"

if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))


from hr_service import ask_hr_assistant
from logger import get_logger


logger = get_logger()

router = APIRouter(
    prefix="/api/v1",
    tags=["HR Assistant"],
)


@router.post(
    "/chat",
    response_model=ChatResponse,
    responses={
        400: {
            "model": ChatResponse,
            "description": "Invalid question",
        },
        503: {
            "model": ChatResponse,
            "description": "Assistant temporarily unavailable",
        },
    },
)
def chat(
    request: ChatRequest,
    response: Response,
):
    """Process an employee's HR-related question."""

    logger.info("Chat API request received.")

    result = ask_hr_assistant(
        request.question
    )

    if result["status"] == "invalid_input":

        response.status_code = 400

    elif result["status"] == "technical_error":

        response.status_code = 503

    else:

        response.status_code = 200

    logger.info(
        "Chat API request completed. Status: %s",
        result["status"],
    )

    return result
