from unittest.mock import patch
from fastapi.testclient import TestClient
from api.main import app


client = TestClient(app)

CHAT_URL = "/api/v1/chat"


# --------------------------------------------------
# SYSTEM ENDPOINT TESTS
# --------------------------------------------------

def test_root_endpoint():

    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health_endpoint():

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# --------------------------------------------------
# SUCCESSFUL ANSWER TEST
# --------------------------------------------------

def test_chat_success():

    mock_result = {
        "success": True,
        "status": "answered",
        "answer": (
            "Employees receive 24 days of "
            "paid annual leave per year."
        ),
        "sources": ["hr_policy.md"],
        "answer_is_valid": True,
        "retry_count": 0,
    }

    question = (
        "How many annual leave days "
        "do employees get?"
    )

    with patch(
        "api.routes.ask_hr_assistant",
        return_value=mock_result,
    ) as mocked_service:

        response = client.post(
            CHAT_URL,
            json={"question": question},
        )

        mocked_service.assert_called_once_with(
            question
        )

    assert response.status_code == 200
    assert response.json() == mock_result


# --------------------------------------------------
# FALLBACK RESPONSE TEST
# --------------------------------------------------

def test_chat_fallback():

    mock_result = {
        "success": True,
        "status": "fallback",
        "answer": (
            "I'm unable to provide a reliable answer "
            "based on the available HR documents. "
            "Please contact the HR department "
            "for clarification."
        ),
        "sources": [],
        "answer_is_valid": False,
        "retry_count": 0,
    }

    with patch(
        "api.routes.ask_hr_assistant",
        return_value=mock_result,
    ):

        response = client.post(
            CHAT_URL,
            json={
                "question": (
                    "What is the maternity leave policy?"
                )
            },
        )

    assert response.status_code == 200
    assert response.json() == mock_result


# --------------------------------------------------
# WHITESPACE INPUT TEST
# --------------------------------------------------

def test_chat_whitespace_question():

    response = client.post(
        CHAT_URL,
        json={"question": "     "},
    )

    data = response.json()

    assert response.status_code == 400
    assert data["status"] == "invalid_input"
    assert data["success"] is False


# --------------------------------------------------
# EMPTY INPUT TEST
# --------------------------------------------------

def test_chat_empty_question():

    with patch(
        "api.routes.ask_hr_assistant"
    ) as mocked_service:

        response = client.post(
            CHAT_URL,
            json={"question": ""},
        )

        mocked_service.assert_not_called()

    assert response.status_code == 422


# --------------------------------------------------
# MISSING FIELD TEST
# --------------------------------------------------

def test_chat_missing_question():

    response = client.post(
        CHAT_URL,
        json={},
    )

    assert response.status_code == 422


# --------------------------------------------------
# QUESTION LENGTH VALIDATION TEST
# --------------------------------------------------

def test_chat_question_too_long():

    response = client.post(
        CHAT_URL,
        json={"question": "a" * 2001},
    )

    assert response.status_code == 422


# --------------------------------------------------
# INVALID DATA TYPE TEST
# --------------------------------------------------

def test_chat_invalid_data_type():

    response = client.post(
        CHAT_URL,
        json={"question": 12345},
    )

    assert response.status_code == 422


# --------------------------------------------------
# TECHNICAL FAILURE TEST
# --------------------------------------------------

def test_chat_technical_failure():

    mock_result = {
        "success": False,
        "status": "technical_error",
        "answer": (
            "The HR Assistant is temporarily "
            "unavailable. Please try again later."
        ),
        "sources": [],
        "answer_is_valid": False,
        "retry_count": 0,
    }

    with patch(
        "api.routes.ask_hr_assistant",
        return_value=mock_result,
    ):

        response = client.post(
            CHAT_URL,
            json={
                "question": "What is the leave policy?"
            },
        )

    assert response.status_code == 503
    assert response.json() == mock_result



# --------------------------------------------------
# CORS ALLOWED ORIGIN TEST
# --------------------------------------------------

def test_cors_allowed_origin():

    response = client.get(
        "/health",
        headers={
            "Origin": "http://localhost:5173"
        },
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == "http://localhost:5173"


# --------------------------------------------------
# CORS DISALLOWED ORIGIN TEST
# --------------------------------------------------

def test_cors_disallowed_origin():

    response = client.get(
        "/health",
        headers={
            "Origin": "https://unknown-website.com"
        },
    )

    assert response.status_code == 200

    assert (
        "access-control-allow-origin"
        not in response.headers
    )


# --------------------------------------------------
# CORS PREFLIGHT TEST
# --------------------------------------------------

def test_cors_preflight():

    response = client.options(
        CHAT_URL,
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == "http://localhost:5173"

    assert "POST" in response.headers[
        "access-control-allow-methods"
    ]
