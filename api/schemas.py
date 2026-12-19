from typing import Literal
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Employee question request schema."""

    question: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="HR-related question from the employee.",
        examples=[
            "How many annual leave days do employees get?"
        ],
    )


class ChatResponse(BaseModel):
    """HR Assistant response schema."""

    success: bool

    status: Literal[
        "answered",
        "fallback",
        "invalid_input",
        "technical_error",
    ]

    answer: str

    sources: list[str] = Field(
        default_factory=list
    )

    answer_is_valid: bool

    retry_count: int = Field(
        default=0,
        ge=0,
    )
