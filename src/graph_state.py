
from typing import TypedDict, Any


class HRAssistantState(TypedDict):
    """Shared state for the HR Assistant LangGraph workflow."""

    question: str
    documents: list[Any]
    document_scores: list[float]
    context: str
    answer: str
    retry_count: int
    is_relevant: bool
    answer_is_valid: bool
    evaluation_feedback: str
