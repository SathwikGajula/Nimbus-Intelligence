from graph_nodes import (
    retrieve_documents_node,
    grade_documents_node,
)

state = {
    "question": "How many annual leave days do employees get?",
    "documents": [],
    "context": "",
    "answer": "",
    "retry_count": 0,
    "is_relevant": False,
}

retrieval_result = retrieve_documents_node(state)
state.update(retrieval_result)

grading_result = grade_documents_node(state)

print("\nDOCUMENT GRADING TEST")
print("=" * 50)

print("Relevant:", grading_result["is_relevant"])
print("Final documents:", len(grading_result["documents"]))

for document in grading_result["documents"]:
    print("Source:", document.metadata.get("source"))
