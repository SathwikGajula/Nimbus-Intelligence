
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from config import ENV_FILE, CHAT_MODEL
from retriever import get_reranked_retriever

load_dotenv(ENV_FILE)


def get_llm():
    """Initialize the Groq language model."""

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is missing from the .env file.")

    return ChatGroq(
        model=CHAT_MODEL,
        temperature=0.2,
        api_key=api_key,
    )


def format_documents(documents):
    """Convert retrieved documents into readable context."""

    formatted_context = []

    for document in documents:
        source = document.metadata.get("source", "Unknown")
        content = document.page_content

        formatted_context.append(
            f"Source: {source}\nContent: {content}"
        )

    return "\n\n".join(formatted_context)


def build_rag_chain():
    """Build the HR RAG chain with Cross-Encoder reranking."""

    retriever = get_reranked_retriever()
    llm = get_llm()

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                """
                You are a professional HR Assistant for Nimbus Tech.

                Answer employee questions using ONLY the information
                explicitly provided in the retrieved context.

                STRICT RULES:

                1. Never invent company policies, rules, dates,
                   numbers, permissions, or employee benefits.

                2. Do not make assumptions or present inferences
                   as confirmed company policies.

                3. Never assume that employees must work from the office
                   on days when remote work is not approved. Only state
                   office attendance requirements when explicitly
                   mentioned in the retrieved documents.

                4. If information is not available, respond:
                   "This information is not available in the
                   provided HR documents."

                5. Clearly distinguish office timings from
                   core collaboration hours.

                6. Do not treat retrieved documents as equally
                   relevant. Use only context that supports
                   the specific question.

                7. Keep answers professional, concise, and clear.

                Context:
                {context}
                """,
            ),
            (
                "human",
                "{question}",
            ),
        ]
    )

    def answer_question(question: str):
        """Retrieve relevant context and generate an HR answer."""

        documents = retriever.invoke(question)

        # Do not call the LLM if no relevant evidence was found.
        if not documents:
            return {
                "answer": (
                    "This information is not available in the "
                    "provided HR documents."
                ),
                "documents": [],
            }

        context = format_documents(documents)

        messages = prompt.format_messages(
            context=context,
            question=question,
        )

        response = llm.invoke(messages)

        return {
            "answer": response.content,
            "documents": documents,
        }

    return answer_question
