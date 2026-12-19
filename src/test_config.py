from pathlib import Path
import sys

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from retriever import get_retriever, get_vector_store, DISTANCE_THRESHOLD


print("\nHR ASSISTANCE - RAW DISTANCE FILTER TEST")
print("=" * 55)

retriever = get_retriever()
vector_store = get_vector_store()

questions = [
    "How many annual leave days do employees get?",
    "What should I do if my VPN shows error ERR-4031?",
    "What is the annual learning budget for employees?",
    "How many maternity leave days do employees get?",
]

for index, question in enumerate(questions, start=1):

    print(f"\nTEST {index}")
    print("=" * 55)

    print("Question:", question)

    raw_results = vector_store.similarity_search_with_score(
        query=question,
        k=20,
    )

    print("\nRAW DISTANCE RESULTS")
    print("-" * 55)

    for document, distance in raw_results:
        print(
            f"{document.metadata.get('source')} "
            f"| Distance: {distance:.4f}"
        )

    filtered_results = retriever.invoke(question)

    print("\nFILTERED DOCUMENTS")
    print("-" * 55)

    if not filtered_results:
        print("No documents passed the distance threshold.")

    for document in filtered_results:
        print("Source:", document.metadata.get("source"))
        print("Content:", document.page_content[:300])
        print("-" * 55)

print("\nRaw distance filtering test completed!")
print("Threshold:", DISTANCE_THRESHOLD)
