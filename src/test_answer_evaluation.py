from pathlib import Path
import sys
import re
import unicodedata

SRC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SRC_DIR))

from rag_chain import build_rag_chain

TEST_CASES = [
    {
        "question": "How many annual leave days do employees get?",
        "expected_keywords": ["24 days", "full-time"],
        "expected_source": "hr_policy.md",
        "answerable": True,
    },
    {
        "question": "What is the annual learning budget for employees?",
        "expected_keywords": ["40,000"],
        "expected_source": "benefits.pdf",
        "answerable": True,
    },
    {
        "question": "What should I do if my VPN shows error ERR-4031?",
        "expected_keywords": ["certificate", "expired", "certificates"],
        "expected_source": "it_guide.docx",
        "answerable": True,
    },
    {
        "question": "How many leave requests were recorded in May 2026?",
        "expected_keywords": ["90", "may"],
        "expected_source": "leave_chart.png",
        "answerable": True,
    },
    {
        "question": "How many maternity leave days do employees get?",
        "expected_keywords": [],
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "Does Nimbus Tech provide pet insurance?",
        "expected_keywords": [],
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "What is the company's relocation allowance?",
        "expected_keywords": [],
        "expected_source": None,
        "answerable": False,
    },
    {
        "question": "Does the company provide a paternity leave policy?",
        "expected_keywords": [],
        "expected_source": None,
        "answerable": False,
    },
]


def get_source_names(documents):
    return [
        Path(str(doc.metadata.get("source", "Unknown"))).name
        for doc in documents
    ]


def normalize_text(text: str) -> str:
    """Normalize Unicode, punctuation and whitespace."""

    text = unicodedata.normalize("NFKC", text)
    text = text.lower()

    # Normalize different hyphen and dash characters.
    text = re.sub(r"[\u2010-\u2015\u2212]", "-", text)

    # Normalize whitespace.
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def evaluate_answer(answer, test_case):
    answer_normalized = normalize_text(answer)

    if not test_case["answerable"]:
        expected_fallback = normalize_text(
            "This information is not available in the provided HR documents."
        )

        return expected_fallback in answer_normalized

    return all(
        normalize_text(keyword) in answer_normalized
        for keyword in test_case["expected_keywords"]
    )


def evaluate():
    rag_chain = build_rag_chain()

    total = len(TEST_CASES)
    answer_passed = 0
    source_passed = 0
    unsupported_passed = 0

    print("\nHR ASSISTANCE - ANSWER EVALUATION")
    print("=" * 75)


    for index, test_case in enumerate(TEST_CASES, start=1):
        print("\n" + "=" * 75)
        print(f"TEST {index}: {test_case['question']}")
        print("-" * 75)

        result = rag_chain(test_case["question"])

        answer = str(result["answer"])
        documents = result["documents"]
        sources = get_source_names(documents)

        print("\nGENERATED ANSWER:")
        print(answer)

        print("\nSOURCES:")
        print(sources if sources else "No relevant documents found.")

        answer_ok = evaluate_answer(answer, test_case)

        if answer_ok:
            answer_passed += 1

        print("\nANSWER CHECK:", "PASS" if answer_ok else "FAIL")

        if test_case["answerable"]:
            source_ok = test_case["expected_source"] in sources

            if source_ok:
                source_passed += 1

            print(
                "SOURCE CHECK:",
                "PASS" if source_ok else "FAIL",
            )

        else:
            unsupported_ok = not documents and answer_ok

            if unsupported_ok:
                unsupported_passed += 1

            print(
                "UNSUPPORTED CHECK:",
                "PASS" if unsupported_ok else "FAIL",
            )


if __name__ == "__main__":
    evaluate()
