import uuid
from app.core.config import EMBEDDING_DIMENSIONS, QDRANT_COLLECTION_NAME
from app.core.qdrant import get_client

COLLECTION_NAME = QDRANT_COLLECTION_NAME


def create_collection():
    from qdrant_client.models import Distance, VectorParams

    client = get_client()

    collections = client.get_collections()

    existing = [
        c.name
        for c in collections.collections
    ]

    if COLLECTION_NAME in existing:
        print("Collection already exists.")
        return

    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(
            size=EMBEDDING_DIMENSIONS,
            distance=Distance.COSINE,
        ),
    )

    print("Collection created successfully!")


def store_chunk(
    chunk_text: str,
    embedding: list[float],
    document_id: int,
    company_id: int,
    chunk_index: int,
    page_number: int,
):
    from qdrant_client.models import PointStruct

    create_collection()
    client = get_client()

    client.upsert(
        collection_name=COLLECTION_NAME,
        points=[
            PointStruct(
                id=str(uuid.uuid4()),
                vector=embedding,
                payload={
                    "document_id": document_id,
                    "company_id": company_id,
                    "chunk_index": chunk_index,
                    "page_number": page_number,
                    "text": chunk_text,
                },
            )
        ],
    )

    print("Chunk stored successfully!")
 
def delete_document_vectors(
    document_id: int,
):
    from qdrant_client.models import (
        FieldCondition,
        Filter,
        FilterSelector,
        MatchValue,
    )

    try:
        client = get_client()
        client.delete(
            collection_name=COLLECTION_NAME,
            points_selector=FilterSelector(
                filter=Filter(
                    must=[
                        FieldCondition(
                            key="document_id",
                            match=MatchValue(
                                value=document_id
                            ),
                        )
                    ]
                )
            ),
        )

        print(
            f"Deleted Qdrant vectors for document {document_id}"
        )

    except Exception as error:
        print(
            "Failed to delete document vectors:",
            repr(error),
        )    
