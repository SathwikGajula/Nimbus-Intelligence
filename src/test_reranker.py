from pathlib import Path
import sys

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from retriever import (
    rerank_with_scores,
    RELEVANCE_THRESHOLD,
    RERANK_TOP_K,
)


def main():
    question = "How many maternity leave days do employees get?"

    print("\nHR ASSISTANCE - CROSS ENCODER RERANKER TEST")
    print("=" * 60)
    print("Question:", question)

    # Step 1: Retrieve and rerank only once
    ranked_results = rerank_with_scores(question)

    print("\nAFTER RERANKING WITH SCORES")
    print("-" * 60)

    if not ranked_results:
        print("No documents retrieved.")
        return

    # Step 2: Display top-ranked candidates
    for rank, (doc, score) in enumerate(
        ranked_results[:RERANK_TOP_K], start=1
    ):
        print(f"\nRank: {rank}")
        print(f"Relevance Score: {score:.4f}")
        print("Source:", doc.metadata.get("source"))
        print("Content:", doc.page_content[:300])
        print("-" * 40)

    # Step 3: Apply the same relevance threshold
    filtered_results = [
        (doc, score)
        for doc, score in ranked_results
        if score >= RELEVANCE_THRESHOLD
    ][:RERANK_TOP_K]

    print("\nAFTER RELEVANCE FILTERING")
    print("-" * 60)

    if not filtered_results:
        print("No sufficiently relevant documents found.")
    else:
        for rank, (doc, score) in enumerate(filtered_results, start=1):
            print(f"\nRank: {rank}")
            print(f"Relevance Score: {score:.4f}")
            print("Source:", doc.metadata.get("source"))
            print("Content:", doc.page_content[:300])
            print("-" * 40)


if __name__ == "__main__":
    main()
