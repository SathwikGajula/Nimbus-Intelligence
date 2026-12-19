from langgraph.graph import StateGraph, START, END

from graph_state import HRAssistantState

from graph_nodes import (
    retrieve_documents_node,
    grade_documents_node,
    format_context_node,
    generate_answer_node,
    evaluate_answer_node,
    route_after_evaluation,
    retry_answer_node,
    fallback_node,
)


def build_hr_graph():
    """Build and compile the HR Assistant LangGraph workflow."""

    workflow = StateGraph(HRAssistantState)

    # Register nodes
    workflow.add_node("retrieve", retrieve_documents_node)
    workflow.add_node("grade", grade_documents_node)
    workflow.add_node("format_context", format_context_node)
    workflow.add_node("generate", generate_answer_node)
    workflow.add_node("evaluate", evaluate_answer_node)
    workflow.add_node("retry", retry_answer_node)
    workflow.add_node("fallback", fallback_node)

    # Connect normal workflow
    workflow.add_edge(START, "retrieve")
    workflow.add_edge("retrieve", "grade")

    # Conditional routing after grading
    workflow.add_conditional_edges(
        "grade",
        lambda state: "relevant" if state["is_relevant"] else "not_relevant",
        {
            "relevant": "format_context",
            "not_relevant": "fallback",
        },
    )

    workflow.add_edge("format_context", "generate")
    workflow.add_edge("generate", "evaluate")

    # Conditional routing after evaluation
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
