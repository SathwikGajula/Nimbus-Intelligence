from graph_nodes import (
    retrieve_documents_node,
    grade_documents_node,
    format_context_node,
    generate_answer_node,
)

state = {
    "question": "How many annual leave days do employees get?",
    "documents": [],
    "context": "",
    "answer": "",
    "retry_count": 0,
    "is_relevant": False,
}

# Step 1: Retrieve documents
state.update(retrieve_documents_node(state))

# Step 2: Grade documents
state.update(grade_documents_node(state))

# Step 3: Format context
state.update(format_context_node(state))

# Step 4: Generate answer
state.update(generate_answer_node(state))

print("\nANSWER GENERATION TEST")
print("=" * 60)

print("Question:", state["question"])
print("\nGenerated Answer:")
print(state["answer"])
