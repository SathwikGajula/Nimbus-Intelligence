from unittest.mock import patch
import pytest
from fastapi.testclient import TestClient
from api.main import app


client = TestClient(app)

BASE_URL = "/api/v1/knowledge"


@pytest.fixture(scope="module")
def overview():

    response = client.get(BASE_URL)

    assert response.status_code == 200

    return response.json()


# ==========================================
# KNOWLEDGE OVERVIEW TESTS
# ==========================================


def test_knowledge_overview_status():

    response = client.get(BASE_URL)

    assert response.status_code == 200


def test_total_documents(overview):

    assert overview["total_documents"] == 6

    assert len(overview["documents"]) == 6


def test_indexed_documents(overview):

    assert overview["indexed_documents"] == 6

    assert all(
        document["is_indexed"]
        for document in overview["documents"]
    )


def test_total_chunks(overview):

    assert overview["total_chunks"] == 11

    actual_chunks = sum(
        document["chunk_count"]
        for document in overview["documents"]
    )

    assert actual_chunks == overview["total_chunks"]


def test_vector_dimensions(overview):

    assert overview["vector_dimensions"] == 384


def test_collection_name(overview):

    assert overview["collection_name"] == "hr_assistance"


def test_document_metadata(overview):

    required_fields = {
        "id",
        "title",
        "filename",
        "file_type",
        "extension",
        "size_bytes",
        "updated_at",
        "chunk_count",
        "is_indexed",
    }

    for document in overview["documents"]:

        assert required_fields.issubset(document.keys())

        assert document["id"] == document["filename"]

        assert document["size_bytes"] > 0

        assert document["chunk_count"] > 0

        assert document["title"]


# ==========================================
# INDIVIDUAL DOCUMENT TESTS
# ==========================================


@pytest.mark.parametrize(
    "filename, expected_type, expected_chunks",
    [
        ("benefits.pdf", "PDF", 2),
        ("faq.csv", "CSV", 3),
        ("holidays.html", "HTML", 1),
        ("hr_policy.md", "Markdown", 3),
        ("it_guide.docx", "Word", 1),
        ("leave_chart.png", "Image", 1),
    ],
)
def test_document_details(
    filename,
    expected_type,
    expected_chunks,
):

    response = client.get(
        f"{BASE_URL}/{filename}"
    )

    assert response.status_code == 200

    document = response.json()

    assert document["filename"] == filename

    assert document["file_type"] == expected_type

    assert document["chunk_count"] == expected_chunks

    assert len(document["chunks"]) == expected_chunks

    assert document["is_indexed"] is True


def test_chunk_integrity(overview):

    for document in overview["documents"]:

        response = client.get(
            f"{BASE_URL}/{document['id']}"
        )

        assert response.status_code == 200

        details = response.json()

        chunk_ids = set()

        for chunk in details["chunks"]:

            assert chunk["id"]

            assert chunk["id"] not in chunk_ids

            chunk_ids.add(chunk["id"])

            assert chunk["content"].strip()

            assert chunk["character_count"] == len(
                chunk["content"]
            )

            assert chunk["source"] == document["filename"]


def test_unknown_document():

    response = client.get(
        f"{BASE_URL}/unknown.pdf"
    )

    assert response.status_code == 404

    assert response.json()["detail"] == (
        "Knowledge document not found."
    )


# ==========================================
# TECHNICAL FAILURE TESTS
# ==========================================


def test_knowledge_overview_failure():

    with patch(
        "api.knowledge_routes.get_knowledge_overview",
        side_effect=ConnectionError(
            "Simulated database failure"
        ),
    ):

        response = client.get(BASE_URL)

    assert response.status_code == 503

    assert response.json()["detail"] == (
        "Knowledge library is temporarily unavailable."
    )


def test_document_details_failure():

    with patch(
        "api.knowledge_routes.get_document_details",
        side_effect=ConnectionError(
            "Simulated database failure"
        ),
    ):

        response = client.get(
            f"{BASE_URL}/benefits.pdf"
        )

    assert response.status_code == 503

    assert response.json()["detail"] == (
        "Unable to retrieve document details."
    )