_model = None


def get_model():
    global _model

    if _model is None:
        from sentence_transformers import SentenceTransformer

        print("Loading embedding model...")
        _model = SentenceTransformer(
            "BAAI/bge-small-en-v1.5"
        )
        print("Embedding model loaded.")

    return _model


def generate_embedding(text: str):
    model = get_model()

    embedding = model.encode(
        text,
        normalize_embeddings=True,
    )

    return embedding.tolist()
