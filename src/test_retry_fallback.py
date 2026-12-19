
from graph_nodes import retry_answer_node, fallback_node

state = {
    "question": "How many annual leave days do employees get?",
    "documents": [],
    "context": (
        "Full-time employees get 24 days of paid annual leave "
        "per calendar year."
    ),
    "answer": "Employees receive 20 days of annual leave.",
    "retry_count": 0,
    "is_relevant": True,
    "answer_is_valid": False,
    "evaluation_feedback": (
        "The answer says 20 days, but the context specifies 24 days."
    ),
}

# Test retry node
retry_result = retry_answer_node(state)

state.update(retry_result)

print("\nRETRY TEST")
print("=" * 50)
print("Retry count:", state["retry_count"])
print("Corrected answer:", state["answer"])

# Test fallback node independently
fallback_result = fallback_node(state)

print("\nFALLBACK TEST")
print("=" * 50)
print("Fallback answer:", fallback_result["answer"])
