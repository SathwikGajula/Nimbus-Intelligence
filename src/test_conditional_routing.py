from graph_nodes import route_after_evaluation

# Test 1: Valid answer
valid_state = {
    "answer_is_valid": True,
    "retry_count": 0,
}

# Test 2: Invalid answer, retry available
retry_state = {
    "answer_is_valid": False,
    "retry_count": 0,
}

# Test 3: Invalid answer, retry exhausted
fallback_state = {
    "answer_is_valid": False,
    "retry_count": 1,
}

print("\nCONDITIONAL ROUTING TEST")
print("=" * 50)

print(
    "Valid answer:",
    route_after_evaluation(valid_state)
)

print(
    "\nInvalid answer:",
    route_after_evaluation(retry_state)
)

print(
    "\nRetry exhausted:",
    route_after_evaluation(fallback_state)
)
