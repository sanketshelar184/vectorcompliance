from dotenv import load_dotenv
import os
from pathlib import Path

load_dotenv()


def _csv_env(name: str, default: str = "") -> list[str]:
    return [
        item.strip()
        for item in os.getenv(name, default).split(",")
        if item.strip()
    ]

ENVIRONMENT = os.getenv(
    "ENVIRONMENT",
    "development",
).strip().lower()

DATABASE_URL = os.getenv("DATABASE_URL")
SQLITE_DATABASE_URL = os.getenv(
    "SQLITE_DATABASE_URL",
    f"sqlite:///{(Path(__file__).resolve().parents[2] / 'vectorcompliance.db').as_posix()}",
)

SECRET_KEY = os.getenv("SECRET_KEY")

ALGORITHM = os.getenv(
    "ALGORITHM",
    "HS256",
)

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv(
        "ACCESS_TOKEN_EXPIRE_MINUTES",
        "30",
    )
)

AI_PROVIDER = os.getenv(
    "AI_PROVIDER",
    "groq",
).lower()

GROQ_API_KEY = os.getenv(
    "GROQ_API_KEY",
    "",
)

GROQ_MODEL = os.getenv(
    "GROQ_MODEL",
    "llama-3.3-70b-versatile",
)

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY",
    "",
)

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-2.5-flash",
)

EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "gemini-embedding-001",
).strip()

EMBEDDING_DIMENSIONS = int(
    os.getenv(
        "EMBEDDING_DIMENSIONS",
        "384",
    )
)

QDRANT_COLLECTION_NAME = os.getenv(
    "QDRANT_COLLECTION_NAME",
    "document_chunks_gemini_384",
).strip()

BREVO_API_KEY = os.getenv(
    "BREVO_API_KEY",
    "",
).strip()

BREVO_SENDER_EMAIL = os.getenv(
    "BREVO_SENDER_EMAIL",
    "",
).strip()

BREVO_SENDER_NAME = os.getenv(
    "BREVO_SENDER_NAME",
    "VectorCompliance AI",
).strip()

OWNER_EMAILS = [
    email.strip().lower()
    for email in os.getenv(
        "OWNER_EMAILS",
        "",
    ).split(",")
    if email.strip()
]

OWNER_EMAIL = os.getenv(
    "OWNER_EMAIL",
    OWNER_EMAILS[0] if OWNER_EMAILS else "",
).strip().lower()

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:3000",
).strip().rstrip("/")

FRONTEND_ORIGINS = _csv_env("FRONTEND_ORIGINS")
ALLOWED_ORIGINS = _csv_env("ALLOWED_ORIGINS")

QDRANT_URL = os.getenv("QDRANT_URL", "").strip()
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "").strip()

DOCUMENT_STORAGE_PROVIDER = os.getenv(
    "DOCUMENT_STORAGE_PROVIDER",
    "local",
).strip().lower()

R2_ACCOUNT_ID = os.getenv("R2_ACCOUNT_ID", "").strip()
R2_ACCESS_KEY_ID = os.getenv("R2_ACCESS_KEY_ID", "").strip()
R2_SECRET_ACCESS_KEY = os.getenv("R2_SECRET_ACCESS_KEY", "").strip()
R2_BUCKET_NAME = os.getenv("R2_BUCKET_NAME", "").strip()
R2_BUCKET = os.getenv("R2_BUCKET", "").strip()
R2_ENDPOINT = os.getenv("R2_ENDPOINT", "").strip()
R2_ENDPOINT_URL = os.getenv("R2_ENDPOINT_URL", "").strip()
R2_PUBLIC_BASE_URL = os.getenv("R2_PUBLIC_BASE_URL", "").strip()

DATABASE_SSLMODE = os.getenv("DATABASE_SSLMODE", "").strip()

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "").strip()
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "").strip()
RAZORPAY_CURRENCY = os.getenv("RAZORPAY_CURRENCY", "INR").strip().upper()
