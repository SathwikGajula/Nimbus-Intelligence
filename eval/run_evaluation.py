import json
import sys
import re
import math
import unicodedata

from pathlib import Path
from time import perf_counter
from datetime import datetime
from collections import defaultdict
from statistics import mean


# --------------------------------------------------
# PROJECT PATHS
# --------------------------------------------------

PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = PROJECT_DIR / "src"
EVAL_DIR = PROJECT_DIR / "eval"

sys.path.insert(0, str(SRC_DIR))

from hr_service import ask_hr_assistant


TEST_FILE = EVAL_DIR / "test_questions.json"
RESULT_FILE = EVAL_DIR / "evaluation_results.json"


# --------------------------------------------------
# LOAD EVALUATION DATASET
# --------------------------------------------------

def load_test_questions():

    if not TEST_FILE.exists():
        raise FileNotFoundError(
            f"Evaluation file not found: {TEST_FILE}"
        )

    with TEST_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


# --------------------------------------------------
# ANSWER NORMALIZATION
# --------------------------------------------------

def normalize_text(text: str) -> str:
    """Normalize common equivalent answer formats."""

    text = unicodedata.normalize("NFKC", text)
    text = text.lower()

    # Normalize hyphens
    text = text.replace("‑", "-")
    text = text.replace("–", "-")
    text = text.replace("—", "-")

    # Remove Markdown formatting
    text = text.replace("*", "")
    text = text.replace("`", "")

    # Normalize currency amounts:
    # 40,000 -> 40000
    # 1,500 -> 1500
    text = re.sub(
        r"(?<=\d),(?=\d)",
        "",
        text,
    )

    # Convert common AM/PM formats to 24-hour time
    def convert_time(match):

        hour = int(match.group(1))
        minute = int(match.group(2) or 0)
        period = match.group(3).lower()

        if period == "pm" and hour != 12:
            hour += 12

        elif period == "am" and hour == 12:
            hour = 0

        return f"{hour:02d}:{minute:02d}"

    text = re.sub(
        r"\b(1[0-2]|[1-9])"
        r"(?::([0-5]\d))?\s*(am|pm)\b",
        convert_time,
        text,
    )

    # Normalize number words
    number_words = {
        "one": "1",
        "two": "2",
        "three": "3",
        "four": "4",
        "five": "5",
        "six": "6",
        "seven": "7",
        "eight": "8",
        "nine": "9",
        "ten": "10",
        "eleven": "11",
        "twelve": "12",
        "twenty-four": "24",
        "thirty": "30",
        "ninety": "90",
    }

    for word, number in number_words.items():

        text = re.sub(
            rf"\b{re.escape(word)}\b",
            number,
            text,
        )

    # Normalize extra whitespace
    text = re.sub(r"\s+", " ", text)

    return text.strip()


# --------------------------------------------------
# KEYWORD EVALUATION
# --------------------------------------------------

def evaluate_keywords(answer, expected_keywords):

    normalized_answer = normalize_text(answer)

    matched = []
    missing = []

    for keyword in expected_keywords:

        normalized_keyword = normalize_text(keyword)

        pattern = (
            rf"(?<!\w)"
            rf"{re.escape(normalized_keyword)}"
            rf"(?!\w)"
        )

        if re.search(pattern, normalized_answer):
            matched.append(keyword)
        else:
            missing.append(keyword)

    return {
        "passed": len(missing) == 0,
        "matched": matched,
        "missing": missing,
    }


# --------------------------------------------------
# SOURCE EVALUATION
# --------------------------------------------------

def evaluate_sources(actual_sources, expected_sources):

    actual = set(actual_sources)
    expected = set(expected_sources)

    matched = expected.intersection(actual)
    missing = expected.difference(actual)

    return {
        "passed": len(missing) == 0,
        "matched": sorted(matched),
        "missing": sorted(missing),
    }


# --------------------------------------------------
# FALLBACK EVALUATION
# --------------------------------------------------

def evaluate_fallback(answer):

    normalized_answer = normalize_text(answer)

    fallback_phrases = [
        "unable to provide a reliable answer",
        "not available",
        "not provided",
        "not included",
        "no information",
        "contact the hr department",
    ]

    return any(
        phrase in normalized_answer
        for phrase in fallback_phrases
    )


# --------------------------------------------------
# METRIC UTILITIES
# --------------------------------------------------

def percentage(passed, total):

    if total == 0:
        return None

    return round((passed / total) * 100, 2)


def percentile_95(values):

    if not values:
        return None

    sorted_values = sorted(values)

    index = math.ceil(
        0.95 * len(sorted_values)
    ) - 1

    return round(sorted_values[index], 3)


# --------------------------------------------------
# MAIN EVALUATION ENGINE
# --------------------------------------------------

def evaluate_hr_assistant():

    print("\nHR ASSISTANT - ADVANCED EVALUATION")
    print("=" * 70)

    test_questions = load_test_questions()

    print("Total test questions:", len(test_questions))

    results = []

    category_stats = defaultdict(
        lambda: {
            "total": 0,
            "passed": 0,
            "failed": 0,
        }
    )

    for index, test in enumerate(
        test_questions,
        start=1,
    ):

        test_id = test["id"]
        category = test["category"]
        question = test["question"]

        expected_status = test["expected_status"]
        expected_keywords = test["expected_keywords"]
        expected_sources = test["expected_sources"]

        print(f"\nTEST {index} - {test_id}")
        print("-" * 70)

        print("Category:", category)
        print("Question:", repr(question))

        # Measure complete service execution time
        start_time = perf_counter()

        response = ask_hr_assistant(question)

        latency = round(
            perf_counter() - start_time,
            3,
        )

        actual_answer = response["answer"]
        actual_status = response["status"]
        actual_sources = response["sources"]

        # Status evaluation
        status_passed = (
            actual_status == expected_status
        )

        # Answer keyword evaluation
        keyword_result = evaluate_keywords(
            actual_answer,
            expected_keywords,
        )

        # Source evaluation
        source_result = evaluate_sources(
            actual_sources,
            expected_sources,
        )

        # Fallback evaluation
        fallback_passed = None

        if expected_status == "fallback":

            fallback_passed = (
                actual_status == "fallback"
                and evaluate_fallback(actual_answer)
            )

        # Determine overall test result
        if expected_status == "answered":

            test_passed = (
                status_passed
                and response["success"]
                and response["answer_is_valid"]
                and keyword_result["passed"]
                and source_result["passed"]
            )

        elif expected_status == "fallback":

            test_passed = (
                status_passed
                and response["success"]
                and fallback_passed
            )

        else:

            test_passed = (
                status_passed
                and not response["success"]
                and not actual_sources
            )

        # Store detailed test results
        result = {
            "id": test_id,
            "category": category,
            "question": question,
            "expected_status": expected_status,
            "actual_status": actual_status,
            "status_passed": status_passed,
            "answer": actual_answer,
            "answer_is_valid": response["answer_is_valid"],
            "expected_keywords": expected_keywords,
            "keyword_evaluation": keyword_result,
            "expected_sources": expected_sources,
            "actual_sources": actual_sources,
            "source_evaluation": source_result,
            "fallback_passed": fallback_passed,
            "latency_seconds": latency,
            "retry_count": response["retry_count"],
            "passed": bool(test_passed),
        }

        results.append(result)

        # Category-wise statistics
        category_stats[category]["total"] += 1

        if test_passed:
            category_stats[category]["passed"] += 1
        else:
            category_stats[category]["failed"] += 1

        # Display individual test results
        print("\nGenerated answer:")
        print(actual_answer)

        print("\nExpected status:", expected_status)
        print("Actual status:", actual_status)

        print("Expected sources:", expected_sources)
        print("Actual sources:", actual_sources)

        print(
            "Matched keywords:",
            keyword_result["matched"],
        )

        print(
            "Missing keywords:",
            keyword_result["missing"],
        )

        print(
            "Missing sources:",
            source_result["missing"],
        )

        print("Latency:", latency, "seconds")
        print("Retries:", response["retry_count"])

        print(
            "RESULT:",
            "PASS" if test_passed else "FAIL",
        )

    # --------------------------------------------------
    # CALCULATE FINAL METRICS
    # --------------------------------------------------

    total_tests = len(results)

    passed_tests = sum(
        result["passed"]
        for result in results
    )

    failed_tests = total_tests - passed_tests

    answer_tests = [
        result for result in results
        if result["expected_status"] == "answered"
    ]

    unsupported_tests = [
        result for result in results
        if result["expected_status"] == "fallback"
    ]

    invalid_tests = [
        result for result in results
        if result["expected_status"] == "invalid_input"
    ]

    # Exclude invalid-input tests from latency metrics
    valid_requests = [
        result for result in results
        if result["expected_status"] != "invalid_input"
    ]

    completed_requests = [
        result for result in valid_requests
        if result["actual_status"] in (
            "answered",
            "fallback",
        )
    ]

    latencies = [
        result["latency_seconds"]
        for result in completed_requests
    ]

    source_hits = sum(
        result["source_evaluation"]["passed"]
        for result in answer_tests
    )

    keyword_hits = sum(
        result["actual_status"] == "answered"
        and result["keyword_evaluation"]["passed"]
        for result in answer_tests
    )

    fallback_hits = sum(
        result["passed"]
        for result in unsupported_tests
    )

    invalid_hits = sum(
        result["passed"]
        for result in invalid_tests
    )

    retried_requests = sum(
        result["retry_count"] > 0
        for result in completed_requests
    )

    technical_failures = sum(
        result["actual_status"] == "technical_error"
        for result in valid_requests
    )

    summary = {
        "total_tests": total_tests,
        "passed_tests": passed_tests,
        "failed_tests": failed_tests,

        "overall_pass_rate": percentage(
            passed_tests,
            total_tests,
        ),

        "source_hit_rate": percentage(
            source_hits,
            len(answer_tests),
        ),

        "answer_keyword_match_rate": percentage(
            keyword_hits,
            len(answer_tests),
        ),

        "unsupported_question_pass_rate": percentage(
            fallback_hits,
            len(unsupported_tests),
        ),

        "invalid_input_pass_rate": percentage(
            invalid_hits,
            len(invalid_tests),
        ),

        "average_latency_seconds": (
            round(mean(latencies), 3)
            if latencies else None
        ),

        "p95_latency_seconds": percentile_95(
            latencies
        ),

        "retry_rate": percentage(
            retried_requests,
            len(completed_requests),
        ),

        "technical_failure_rate": percentage(
            technical_failures,
            len(valid_requests),
        ),

        "technical_failures": technical_failures,
    }

    # --------------------------------------------------
    # CATEGORY-WISE RESULTS
    # --------------------------------------------------

    for category, stats in category_stats.items():

        stats["pass_rate"] = percentage(
            stats["passed"],
            stats["total"],
        )

    # --------------------------------------------------
    # DISPLAY FINAL REPORT
    # --------------------------------------------------

    print("\n\nFINAL EVALUATION SUMMARY")
    print("=" * 70)

    for metric, value in summary.items():

        label = metric.replace("_", " ").title()

        if value is None:
            print(f"{label}: N/A")

        elif metric.endswith("_rate"):
            print(f"{label}: {value}%")

        else:
            print(f"{label}: {value}")

    print("\nCATEGORY-WISE RESULTS")
    print("=" * 70)

    for category, stats in category_stats.items():

        print(
            f"{category}: "
            f"{stats['passed']}/{stats['total']} "
            f"({stats['pass_rate']}%)"
        )

    # --------------------------------------------------
    # DISPLAY FAILED TESTS
    # --------------------------------------------------

    failed_results = [
        result for result in results
        if not result["passed"]
    ]

    if failed_results:

        print("\nFAILED TEST CASES")
        print("=" * 70)

        for result in failed_results:

            print(
                f"{result['id']} | "
                f"{result['category']} | "
                f"{result['question']}"
            )

            print(
                "Status:",
                result["actual_status"],
            )

            print(
                "Missing keywords:",
                result["keyword_evaluation"]["missing"],
            )

            print(
                "Missing sources:",
                result["source_evaluation"]["missing"],
            )

            print("-" * 70)

    # --------------------------------------------------
    # SAVE JSON EVALUATION REPORT
    # --------------------------------------------------

    report = {
        "evaluation_timestamp": (
            datetime.now().astimezone().isoformat()
        ),
        "summary": summary,
        "category_results": dict(category_stats),
        "test_results": results,
    }

    with RESULT_FILE.open(
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            report,
            file,
            indent=4,
            ensure_ascii=False,
        )

    print("\nEvaluation report saved to:")
    print(RESULT_FILE)

    print("\nEVALUATION COMPLETED!")


if __name__ == "__main__":
    evaluate_hr_assistant()
