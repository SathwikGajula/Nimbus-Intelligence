from graph_state import HRAssistantState

from retriever import (
    rerank_with_scores,
    RELEVANCE_THRESHOLD,
    RERANK_TOP_K,
)

from rag_chain import get_llm
from logger import get_logger

from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field


# Initialize centralized application logger
logger = get_logger()


def retrieve_documents_node(state: HRAssistantState):
    """Retrieve candidate documents and calculate Cross-Encoder scores once."""

    logger.info("[Node] Retrieving relevant HR documents...")

    question = state["question"]

    # Retrieve and rerank candidates in a single operation.
    ranked_results = rerank_with_scores(question)

    documents = [
        document
        for document, score in ranked_results
    ]

    scores = [
        float(score)
        for document, score in ranked_results
    ]

    logger.info(
        "Candidate documents retrieved: %d",
        len(documents),
    )

    logger.info(
        "Cross-Encoder scores calculated: %d",
        len(scores),
    )

    return {
        "documents": documents,
        "document_scores": scores,
        "is_relevant": False,
    }


def grade_documents_node(state: HRAssistantState):
    """Filter documents using their already-calculated Cross-Encoder scores."""

    logger.info("[Node] Grading document relevance...")

    documents = state["documents"]
    scores = state["document_scores"]

    if not documents:
        logger.warning("No candidate documents found.")

        return {
            "documents": [],
            "document_scores": [],
            "is_relevant": False,
        }

    # Pair each document with its existing relevance score.
    scored_documents = list(zip(documents, scores))

    relevant_results = [
        (document, score)
        for document, score in scored_documents
        if score >= RELEVANCE_THRESHOLD
    ]

    # Keep only the highest-ranked relevant documents.
    relevant_results = relevant_results[:RERANK_TOP_K]

    relevant_documents = [
        document
        for document, score in relevant_results
    ]

    relevant_scores = [
        score
        for document, score in relevant_results
    ]

    logger.info(
        "Documents before grading: %d",
        len(documents),
    )

    logger.info(
        "Documents after grading: %d",
        len(relevant_documents),
    )

    for index, (document, score) in enumerate(
        relevant_results,
        start=1,
    ):
        logger.debug(
            "Document rank: %d | Relevance score: %.4f",
            index,
            score,
        )

    is_relevant = len(relevant_documents) > 0

    if is_relevant:
        logger.info("Relevant documents found: True")
    else:
        logger.warning("No documents passed the relevance threshold.")

    return {
        "documents": relevant_documents,
        "document_scores": relevant_scores,
        "is_relevant": is_relevant,
    }


def format_context_node(state: HRAssistantState):
    """Format relevant documents into LLM-ready context."""

    logger.info("[Node] Formatting document context...")

    documents = state["documents"]

    formatted_context = []

    for document in documents:
        source = document.metadata.get("source", "Unknown")
        content = document.page_content

        formatted_context.append(
            f"Source: {source}\nContent: {content}"
        )

    context = "\n\n".join(formatted_context)

    logger.info(
        "Context length: %d characters",
        len(context),
    )

    return {
        "context": context,
    }


def generate_answer_node(state: HRAssistantState):
    """Generate an HR answer using the retrieved context."""

    logger.info("[Node] Generating answer using Groq LLM...")

    question = state["question"]
    context = state["context"]

    llm = get_llm()

    prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            """
            You are a professional HR Assistant for Nimbus Tech.

            Answer the employee's question using ONLY the
            information explicitly provided in the context.

            STRICT RULES:
            1. Never invent HR policies or benefits.
            2. Never make unsupported assumptions.
            3. If the answer is unavailable, say:
               "This information is not available in the
               provided HR documents."
            4. Keep the answer professional and concise.

            Context:
            {context}
            """
        ),
        ("human", "{question}"),
    ])

    messages = prompt.format_messages(
        context=context,
        question=question,
    )

    response = llm.invoke(messages)

    answer = response.content

    logger.info("Answer generated successfully.")

    return {
        "answer": answer,
    }


class AnswerEvaluation(BaseModel):
    """Structured evaluation result."""

    is_valid: bool = Field(
        description="Whether the answer is fully supported by the context."
    )

    feedback: str = Field(
        description="Brief explanation of the evaluation."
    )


def evaluate_answer_node(state: HRAssistantState):
    """Check whether the generated answer is grounded in HR documents."""

    logger.info("[Node] Evaluating generated answer...")

    llm = get_llm()

    evaluator = llm.with_structured_output(AnswerEvaluation)

    evaluation_prompt = f"""
    You are evaluating an HR Assistant's generated answer.

    Question:
    {state["question"]}

    Retrieved Context:
    {state["context"]}

    Generated Answer:
    {state["answer"]}

    Rules:
    1. Check whether every factual claim in the answer is supported
       by the retrieved context.
    2. Do not accept invented policies, dates, or numbers.
    3. Mark the answer valid only if it is sufficiently supported.
    4. If the answer correctly says information is unavailable
       when the context does not contain it, mark it valid.

    Return your evaluation.
    """

    result = evaluator.invoke(evaluation_prompt)

    if result.is_valid:
        logger.info("Answer evaluation passed.")
    else:
        logger.warning("Answer evaluation failed.")

    # Keep evaluation feedback in graph state.
    # Do not write potentially confidential feedback to log files.

    return {
        "answer_is_valid": result.is_valid,
        "evaluation_feedback": result.feedback,
    }


def route_after_evaluation(state: HRAssistantState):
    """Decide what happens after answer evaluation."""

    logger.info("[Router] Deciding next workflow step...")

    if state["answer_is_valid"]:
        logger.info("Decision: Answer accepted.")
        return "accepted"

    if state["retry_count"] < 1:
        logger.warning(
            "Decision: Answer rejected. Retry generation."
        )
        return "retry"

    logger.warning(
        "Decision: Retry limit reached. Use fallback."
    )

    return "fallback"


def retry_answer_node(state: HRAssistantState):
    """Regenerate an answer using the evaluator's feedback."""

    logger.warning("[Node] Retrying answer generation...")

    llm = get_llm()

    retry_prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            """
            You are a professional HR Assistant for Nimbus Tech.

            Generate a corrected answer using ONLY the provided context.

            Follow the evaluation feedback carefully.
            Never invent HR policies, numbers, or benefits.

            If the information cannot be answered from the context,
            clearly state that it is unavailable.

            Context:
            {context}
            """
        ),
        (
            "human",
            """
            Question:
            {question}

            Previous answer:
            {answer}

            Evaluation feedback:
            {feedback}

            Generate a corrected answer.
            """
        ),
    ])

    messages = retry_prompt.format_messages(
        context=state["context"],
        question=state["question"],
        answer=state["answer"],
        feedback=state["evaluation_feedback"],
    )

    response = llm.invoke(messages)

    retry_count = state["retry_count"] + 1

    logger.info("Retry answer generated successfully.")

    logger.info("Current retry count: %d", retry_count)

    return {
        "answer": response.content,
        "retry_count": retry_count,
    }


def fallback_node(state: HRAssistantState):
    """Return a safe response when a reliable answer is unavailable."""

    logger.warning("[Node] Returning safe fallback response.")

    return {
        "answer": (
            "I'm unable to provide a reliable answer based on "
            "the available HR documents. Please contact the HR "
            "department for clarification."
        )
    }
