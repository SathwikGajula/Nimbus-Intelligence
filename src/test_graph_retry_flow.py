from langgraph.graph import StateGraph, START, END

from graph_state import HRAssistantState
from graph_nodes import (
    evaluate_answer_node,
    route_after_evaluation,
    retry_answer_node,
    fallback_node,
)


def create_wrong_answer_node(state: HRAssistantState):
    """Create an intentionally incorrect answer for testing."""

    print("\n[Test] Creating an intentionally incorrect answer...")

    return {
        "answer": "Full-time employees receive 20 days of paid annual leave.",
        "retry_count": 0,
    }


def build_retry_test_graph():
    workflow = StateGraph(HRAssistantState)

    workflow.add_node("wrong_answer", create_wrong_answer_node)
    workflow.add_node("evaluate", evaluate_answer_node)
    workflow.add_node("retry", retry_answer_node)
    workflow.add_node("fallback", fallback_node)

    workflow.add_edge(START, "wrong_answer")
    workflow.add_edge("wrong_answer", "evaluate")

    workflow.add_conditional_edges(
        "evaluate",
        route_after_evaluation,
        {
            "accepted": END,
            "retry": "retry",
            "fallback": "fallback",
        },
    )

    workflow.add_edge("retry", "evaluate")
    workflow.add_edge("fallback", END)

    return workflow.compile()


if __name__ == "__main__":

    graph = build_retry_test_graph()

    initial_state = {
        "question": "How many annual leave days do full-time employees get?",
        "documents": [],
        "document_scores": [],
        "context": """
        According to the HR policy, full-time employees receive
        24 days of paid annual leave per calendar year.
        """,
        "answer": "",
        "retry_count": 0,
        "is_relevant": True,
        "answer_is_valid": False,
        "evaluation_feedback": "",
    }

    print("\nHR ASSISTANT - LANGGRAPH RETRY FLOW TEST")
    print("=" * 55)

    result = graph.invoke(initial_state)

    print("\nFINAL RESULT")
    print("=" * 55)
    print(f"Question: {result['question']}")
    print(f"Answer: {result['answer']}")
    print(f"Valid: {result['answer_is_valid']}")
    print(f"Retries: {result['retry_count']}")
    print(f"Evaluation feedback: {result['evaluation_feedback']}")
