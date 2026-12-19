from graph_nodes import (
    retrieve_documents_node,
    grade_documents_node,
    format_context_node,
    generate_answer_node,
    evaluate_answer_node,
)

state = {
    "question": "How many annual leave days do employees get?",
    "documents": [],
    "context": "",
    "answer": "",
    "retry_count": 0,
    "is_relevant": False,
    "answer_is_valid": False,
    "evaluation_feedback": "",
}

# Retrieval
state.update(retrieve_documents_node(state))

# Grading
state.update(grade_documents_node(state))

# Context formatting
state.update(format_context_node(state))

# Answer generation
state.update(generate_answer_node(state))

# Answer evaluation
state.update(evaluate_answer_node(state))

print("\nANSWER EVALUATION TEST")
print("=" * 60)

print("Question:", state["question"])
print("Answer:", state["answer"])
print("Valid:", state["answer_is_valid"])
print("Feedback:", state["evaluation_feedback"])
