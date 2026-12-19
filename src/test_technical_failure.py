import json

from unittest.mock import patch

from hr_service import ask_hr_assistant


def test_technical_failure():
    """Verify graceful recovery from a simulated Groq failure."""

    print("\nHR ASSISTANT - TECHNICAL FAILURE TEST")
    print("=" * 60)

    question = "How many annual leave days do employees get?"

    print("\nSimulating Groq API connection failure...")

    # Temporarily replace get_llm with a simulated failure.
    with patch(
        "graph_nodes.get_llm",
        side_effect=ConnectionError(
            "Simulated Groq API connection failure"
        ),
    ) as mocked_llm:

        result = ask_hr_assistant(question)

        # Confirm that the simulated failure was triggered.
        mocked_llm.assert_called_once()

    print("\nRESPONSE")
    print("=" * 60)

    print(
        json.dumps(
            result,
            indent=4,
            ensure_ascii=False,
        )
    )

    # Validate graceful error handling.
    assert result["success"] is False, (
        "Failed request should not be marked successful."
    )

    assert result["status"] == "technical_error", (
        "Expected technical_error status."
    )

    assert result["answer_is_valid"] is False, (
        "Failed answer should not be marked valid."
    )

    assert result["sources"] == [], (
        "Failed request should not return sources."
    )

    assert "temporarily unavailable" in result["answer"], (
        "Expected a safe user-friendly error message."
    )

    print("\n" + "=" * 60)
    print("TECHNICAL FAILURE TEST PASSED!")


if __name__ == "__main__":
    test_technical_failure()
