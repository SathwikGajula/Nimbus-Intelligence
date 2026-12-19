from pathlib import Path
import sys

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from retriever import (
    rerank_with_scores,
    RELEVANCE_THRESHOLD,
    RERANK_TOP_K,
)


TEST_CASES = [
    {
        "question": "How many annual leave days do employees get?",
        "expected_source": "hr_policy.md",
        "answerable": True,
    },
    {
        "question": "What is the annual learning budget for employees?",
        "expected_source": "benefits.pdf",
        "answerable": True,
    },
    {
        "question": "What should I do if my VPN shows error ERR-4031?",
        "expected_source": "it_guide.docx",
        "answerable": True,
    },
    {
        "question": "How many leave requests were recorded in May 2026?",
        "expected_source": "leave_chart.png",
        "answerable": True,
    },
    {
        "question": "How many maternity leave days do employees get?",
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "Does Nimbus Tech provide pet insurance?",
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "What is the company's relocation allowance?",
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "Does the company provide a paternity leave policy?",
        "expected_source": None,
        "answerable": False,
    },
]


def get_source_name(document):
    source = document.metadata.get("source", "Unknown")
    return Path(str(source)).name


def evaluate():
    supported_total = 0
    supported_hits = 0

    unsupported_total = 0
    unsupported_rejections = 0

    print("\nHR ASSISTANCE - RETRIEVAL EVALUATION")
    print("=" * 75)
    print("Relevance threshold:", RELEVANCE_THRESHOLD)
    print("Maximum returned documents:", RERANK_TOP_K)

    for index, test_case in enumerate(TEST_CASES, start=1):
        question = test_case["question"]
        expected_source = test_case["expected_source"]
        answerable = test_case["answerable"]

        print("\n" + "=" * 75)
        print(f"TEST {index}: {question}")
        print("-" * 75)

        ranked_results = rerank_with_scores(question)

        filtered_results = [
            (doc, score)
            for doc, score in ranked_results
            if score >= RELEVANCE_THRESHOLD
        ][:RERANK_TOP_K]

        retrieved_sources = [
            get_source_name(doc)
            for doc, score in filtered_results
        ]

        print("Retrieved sources:", retrieved_sources)

        if answerable:
            supported_total += 1

            passed = expected_source in retrieved_sources

            if passed:
                supported_hits += 1

            print("Expected source:", expected_source)
            print("Result:", "PASS" if passed else "FAIL")

        else:
            unsupported_total += 1

            passed = len(filtered_results) == 0

            if passed:
                unsupported_rejections += 1

            print("Expected source: No relevant source")
            print("Result:", "PASS" if passed else "FAIL")

        if filtered_results:
            print("\nSelected document scores:")

            for doc, score in filtered_results:
                print(
                    f"- {get_source_name(doc)} | Score: {score:.4f}"
                )
        else:
            print("No documents passed the relevance threshold.")

    supported_accuracy = (
        supported_hits / supported_total * 100
        if supported_total else 0
    )

    unsupported_accuracy = (
        unsupported_rejections / unsupported_total * 100
        if unsupported_total else 0
    )

    total_tests = supported_total + unsupported_total
    total_passed = supported_hits + unsupported_rejections

    overall_accuracy = (
        total_passed / total_tests * 100
        if total_tests else 0
    )

    print("\n" + "=" * 75)
    print("FINAL EVALUATION SUMMARY")
    print("=" * 75)

    print(
        f"Supported question source-hit rate: "
        f"{supported_hits}/{supported_total} "
        f"({supported_accuracy:.2f}%)"
    )

    print(
        f"Unsupported question rejection rate: "
        f"{unsupported_rejections}/{unsupported_total} "
        f"({unsupported_accuracy:.2f}%)"
    )

    print(
        f"Overall test pass rate: "
        f"{total_passed}/{total_tests} "
        f"({overall_accuracy:.2f}%)"
    )


if __name__ == "__main__":
    evaluate()
