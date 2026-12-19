
from graph_builder import build_hr_graph
from graph_state import HRAssistantState


def test_full_graph():
    """Test the complete HR Assistant LangGraph workflow."""

    print("\nHR ASSISTANT - FULL LANGGRAPH TEST")
    print("=" * 60)

    graph = build_hr_graph()

    initial_state: HRAssistantState = {
        "question": (
            "How many annual leave days do full-time employees get?"
        ),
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

    print("\nFINAL RESULT")
    print("=" * 60)

    print("Question:", result["question"])
    print("Answer:", result["answer"])
    print("Valid:", result["answer_is_valid"])
    print("Retries:", result["retry_count"])

    print("\nSources:")

    for document in result["documents"]:
        print("-", document.metadata.get("source", "Unknown"))

    # Validate the final result
    assert result["is_relevant"], "No relevant documents found."

    assert result["answer_is_valid"], "Answer validation failed."

    assert "24" in result["answer"], "Expected answer was not found."

    print("\nFull LangGraph test completed successfully!")


if __name__ == "__main__":
    test_full_graph()
