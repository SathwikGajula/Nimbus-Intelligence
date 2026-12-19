from functools import lru_cache

from graph_builder import build_hr_graph
from graph_state import HRAssistantState
from logger import get_logger


logger = get_logger()


@lru_cache(maxsize=1)
def get_hr_graph():
    """Initialize and cache the compiled LangGraph workflow."""

    logger.info("Initializing HR Assistant LangGraph workflow.")

    return build_hr_graph()


def ask_hr_assistant(question: str) -> dict:
    """Execute the HR Assistant workflow with safe error handling."""

    question = question.strip()

    # Validate employee input
    if not question:
        logger.warning("Empty question received.")

        return {
            "success": False,
            "status": "invalid_input",
            "answer": "Please enter a valid HR-related question.",
            "sources": [],
            "answer_is_valid": False,
            "retry_count": 0,
        }

    try:
        logger.info("Processing HR Assistant request.")

        graph = get_hr_graph()

        initial_state: HRAssistantState = {
            "question": question,
            "documents": [],
            "document_scores": [],
            "context": "",
            "answer": "",
            "retry_count": 0,
            "is_relevant": False,
            "answer_is_valid": False,
            "evaluation_feedback": "",
        }

        # Execute the complete LangGraph workflow
        result = graph.invoke(initial_state)

        # Extract unique source names
        sources = list(
            dict.fromkeys(
                document.metadata.get("source", "Unknown")
                for document in result["documents"]
            )
        )

        status = (
            "answered"
            if result["answer_is_valid"]
            else "fallback"
        )

        logger.info(
            "HR Assistant request completed. Status: %s",
            status,
        )

        return {
            "success": True,
            "status": status,
            "answer": result["answer"],
            "sources": sources,
            "answer_is_valid": result["answer_is_valid"],
            "retry_count": result["retry_count"],
        }

    except Exception as error:

        # Log the exception type without exposing sensitive data
        logger.error(
            "HR Assistant request failed. Error type: %s",
            type(error).__name__,
        )

        return {
            "success": False,
            "status": "technical_error",
            "answer": (
                "The HR Assistant is temporarily unavailable. "
                "Please try again later."
            ),
            "sources": [],
            "answer_is_valid": False,
            "retry_count": 0,
        }
