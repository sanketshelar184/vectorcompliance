def extract_pages(pdf_path: str):
    """
    Returns:
    [
        {
            "page": 1,
            "text": "...."
        },
        ...
    ]
    """

    import fitz

    document = fitz.open(pdf_path)

    pages = []

    for index, page in enumerate(document):

        text = page.get_text().strip()

        if text:

            pages.append(
                {
                    "page": index + 1,
                    "text": text,
                }
            )

    document.close()

    return pages
