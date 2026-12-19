from knowledge_service import get_knowledge_overview


def main():

    print("=" * 65)
    print("NIMBUS INTELLIGENCE - KNOWLEDGE LIBRARY TEST")
    print("=" * 65)

    overview = get_knowledge_overview()

    print("\nKNOWLEDGE BASE STATISTICS")
    print("-" * 65)

    print(
        f"Total documents: "
        f"{overview['total_documents']}"
    )

    print(
        f"Indexed documents: "
        f"{overview['indexed_documents']}"
    )

    print(
        f"Total chunks: "
        f"{overview['total_chunks']}"
    )

    print(
        f"Vector dimensions: "
        f"{overview['vector_dimensions']}"
    )

    print(
        f"Collection: "
        f"{overview['collection_name']}"
    )

    print("\nDOCUMENT DETAILS")
    print("=" * 65)

    for document in overview["documents"]:

        print(f"\nTitle: {document['title']}")
        print(f"Filename: {document['filename']}")
        print(f"Type: {document['file_type']}")

        print(
            f"Size: "
            f"{document['size_bytes'] / 1024:.2f} KB"
        )

        print(
            f"Indexed chunks: "
            f"{document['chunk_count']}"
        )

        print(
            f"Indexed: "
            f"{document['is_indexed']}"
        )

        print("-" * 65)

    assert overview["total_documents"] > 0

    assert overview["total_chunks"] > 0

    assert overview["vector_dimensions"] > 0

    assert (
        overview["indexed_documents"]
        == overview["total_documents"]
    ), "Some source documents are not indexed."

    assert sum(
        document["chunk_count"]
        for document in overview["documents"]
    ) == overview["total_chunks"], (
        "Some indexed chunks could not be "
        "matched to source files."
    )

    print("\nKNOWLEDGE LIBRARY TEST PASSED!")


if __name__ == "__main__":
    main()
