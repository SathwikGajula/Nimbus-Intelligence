from pathlib import Path
import sys

SRC_DIR = Path(__file__).resolve().parent
PROJECT_DIR = SRC_DIR.parent

sys.path.insert(0, str(SRC_DIR))

from rag_chain import build_rag_chain


def main():
    rag_chain = build_rag_chain()

    questions = [
        "How many annual leave days do employees get?",
        "What is the annual learning budget for employees?",
        "What should I do if my VPN shows error ERR-4031?",
        "How many maternity leave days do employees get?",
    ]

    for question in questions:
        print("\n" + "=" * 70)
        print("QUESTION:", question)
        print("-" * 70)

        result = rag_chain(question)

        print("\nANSWER:")
        print(result["answer"])

        print("\nSOURCES USED:")

        if result["documents"]:
            for document in result["documents"]:
                print("-", document.metadata.get("source", "Unknown"))
        else:
            print("No relevant documents found.")

        print("=" * 70)


if __name__ == "__main__":
    main()
