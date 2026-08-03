import os
import posixpath
from dataclasses import dataclass


@dataclass(frozen=True)
class StorageObject:
    key: str
    content_type: str
    filename: str


def storage_provider() -> str:
    return os.getenv("DOCUMENT_STORAGE_PROVIDER", "local").strip().lower()


def is_cloud_storage_enabled() -> bool:
    provider = storage_provider()
    return provider not in {"", "local"}


def build_storage_key(*parts: str) -> str:
    cleaned_parts = [
        part.strip("/\\")
        for part in parts
        if part and part.strip("/\\")
    ]

    if not cleaned_parts:
        return ""

    return posixpath.join(*cleaned_parts)


def storage_bucket() -> str:
    bucket = (
        os.getenv("R2_BUCKET_NAME")
        or os.getenv("R2_BUCKET")
        or os.getenv("S3_BUCKET")
        or os.getenv("S3_BUCKET_NAME")
        or ""
    ).strip()
    if not bucket:
        raise ValueError(
            "R2_BUCKET_NAME (or R2_BUCKET / S3_BUCKET) is required when cloud storage is enabled"
        )
    return bucket


def storage_endpoint_url() -> str | None:
    value = (
        os.getenv("R2_ENDPOINT")
        or os.getenv("R2_ENDPOINT_URL")
        or os.getenv("S3_ENDPOINT_URL")
        or os.getenv("S3_ENDPOINT")
        or ""
    ).strip()
    if not value:
        account_id = os.getenv("R2_ACCOUNT_ID", "").strip()
        if account_id:
            value = f"https://{account_id}.r2.cloudflarestorage.com"
    return value or None


def validate_cloud_storage_configuration() -> None:
    if not is_cloud_storage_enabled():
        return

    bucket = storage_bucket()
    endpoint = storage_endpoint_url()

    placeholder_values = {
        "your-r2-bucket",
        "your-bucket",
        "<account-id>",
    }

    if bucket.lower() in placeholder_values:
        raise ValueError("R2 bucket is still set to a placeholder value")

    if endpoint and any(value in endpoint.lower() for value in placeholder_values):
        raise ValueError("R2 endpoint is still set to a placeholder value")


def storage_public_base_url() -> str | None:
    value = (
        os.getenv("R2_PUBLIC_BASE_URL")
        or os.getenv("S3_PUBLIC_BASE_URL")
        or ""
    ).strip()
    return value or None


def _boto3_client():
    import boto3

    return boto3.client(
        "s3",
        region_name=(
            os.getenv("R2_REGION")
            or os.getenv("S3_REGION")
            or "us-east-1"
        ),
        aws_access_key_id=(
            os.getenv("R2_ACCESS_KEY_ID")
            or os.getenv("S3_ACCESS_KEY_ID")
            or ""
        ).strip() or None,
        aws_secret_access_key=(
            os.getenv("R2_SECRET_ACCESS_KEY")
            or os.getenv("S3_SECRET_ACCESS_KEY")
            or ""
        ).strip() or None,
        endpoint_url=storage_endpoint_url(),
    )


def upload_document_bytes(
    *,
    key: str,
    body: bytes,
    content_type: str,
) -> StorageObject:
    if not is_cloud_storage_enabled():
        os.makedirs(os.path.dirname(key) or ".", exist_ok=True)
        with open(key, "wb") as file_handle:
            file_handle.write(body)
        return StorageObject(
            key=key,
            content_type=content_type,
            filename=key,
        )

    validate_cloud_storage_configuration()
    client = _boto3_client()
    client.put_object(
        Bucket=storage_bucket(),
        Key=key,
        Body=body,
        ContentType=content_type,
    )
    return StorageObject(
        key=key,
        content_type=content_type,
        filename=key,
    )


def delete_document_object(key: str) -> None:
    if not is_cloud_storage_enabled():
        if os.path.exists(key):
            os.remove(key)
        return

    client = _boto3_client()
    client.delete_object(
        Bucket=storage_bucket(),
        Key=key,
    )


def open_document_object(key: str) -> bytes:
    if not is_cloud_storage_enabled():
        with open(key, "rb") as file_handle:
            return file_handle.read()

    client = _boto3_client()
    try:
        response = client.get_object(
            Bucket=storage_bucket(),
            Key=key,
        )
    except Exception as error:
        error_code = (
            error.response.get("Error", {}).get("Code")
            if hasattr(error, "response")
            else None
        )

        if error_code in {"NoSuchKey", "404", "NotFound"}:
            raise FileNotFoundError(key) from error

        raise

    return response["Body"].read()
