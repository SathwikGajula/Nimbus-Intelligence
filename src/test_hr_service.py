
import json

from hr_service import ask_hr_assistant


def test_hr_service():

    print("\nHR ASSISTANT - SERVICE LAYER TEST")
    print("=" * 60)

    test_cases = [
        (
            "How many annual leave days do employees get?",
            "answered",
        ),
        (
            "How many maternity leave days do employees get?",
            "fallback",
        ),
        (
            "",
            "invalid_input",
        ),
    ]

    for index, (question, expected_status) in enumerate(
        test_cases,
        start=1,
    ):

        print(f"\nTEST CASE {index}")
        print("-" * 60)

        print("Question:", repr(question))

        result = ask_hr_assistant(question)

        print(
            json.dumps(
                result,
                indent=4,
                ensure_ascii=False,
            )
        )

        assert result["status"] == expected_status, (
            f"Expected {expected_status}, "
            f"received {result['status']}"
        )

        print("TEST PASSED")

    print("\n" + "=" * 60)
    print("ALL SERVICE LAYER TESTS PASSED!")


if __name__ == "__main__":
    test_hr_service()
