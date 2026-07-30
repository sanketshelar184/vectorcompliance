from typing import List


def chunk_pages(
    pages: List[dict],
    chunk_size: int = 1000,
    overlap: int = 200,
):
    """
    Convert PDF pages into overlapping chunks while
    preserving page numbers.

    Returns:
    [
        {
            "page": 1,
            "text": "chunk..."
        },
        ...
    ]
    """

    chunks = []

    for page in pages:

        text = page["text"]
        page_number = page["page"]

        start = 0

        while start < len(text):

            end = start + chunk_size

            chunks.append(
                {
                    "page": page_number,
                    "text": text[start:end],
                }
            )

            start += chunk_size - overlap

    return chunks