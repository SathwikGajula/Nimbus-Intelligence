from graph_nodes import retrieve_documents_node

initial_state = {
    "question": "How many annual leave days do employees get?",
    "documents": [],
    "context": "",
    "answer": "",
    "retry_count": 0,
    "is_relevant": False,
}

result = retrieve_documents_node(initial_state)

print("\nRETRIEVAL NODE TEST")
print("=" * 50)

print("Relevant:", result["is_relevant"])
print("Documents:", len(result["documents"]))

for document in result["documents"]:
    print("\nSource:", document.metadata.get("source"))
    print("Content:", document.page_content[:200])
