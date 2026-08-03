import os
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

os.environ.setdefault("ENVIRONMENT", "development")

from app.services import storage_service


class StorageServiceTests(unittest.TestCase):
    def test_build_storage_key_uses_forward_slashes(self):
        self.assertEqual(
            storage_service.build_storage_key("uploads", "test.pdf"),
            "uploads/test.pdf",
        )

    def test_local_upload_writes_file(self):
        with patch.dict(
            os.environ,
            {"DOCUMENT_STORAGE_PROVIDER": "local"},
            clear=False,
        ):
            with patch("builtins.open", unittest.mock.mock_open()) as mocked_open:
                result = storage_service.upload_document_bytes(
                    key="uploads/test.pdf",
                    body=b"pdf-bytes",
                    content_type="application/pdf",
                )

        self.assertEqual(result.key, "uploads/test.pdf")
        mocked_open.assert_called_once()

    def test_r2_upload_uses_boto3_client(self):
        fake_client = MagicMock()
        sys.modules["boto3"] = SimpleNamespace(client=MagicMock(return_value=fake_client))
        with patch.dict(
            os.environ,
            {
                "DOCUMENT_STORAGE_PROVIDER": "s3",
                "R2_BUCKET": "documents",
                "R2_REGION": "auto",
                "R2_ACCESS_KEY_ID": "key",
                "R2_SECRET_ACCESS_KEY": "secret",
                "R2_ENDPOINT_URL": "https://example.r2.cloudflarestorage.com",
            },
            clear=False,
        ):
            result = storage_service.upload_document_bytes(
                key="uploads/test.pdf",
                body=b"pdf-bytes",
                content_type="application/pdf",
            )

        fake_client.put_object.assert_called_once()
        self.assertEqual(result.key, "uploads/test.pdf")
        sys.modules.pop("boto3", None)

    def test_r2_delete_removes_object_from_bucket(self):
        fake_client = MagicMock()
        sys.modules["boto3"] = SimpleNamespace(client=MagicMock(return_value=fake_client))
        with patch.dict(
            os.environ,
            {
                "DOCUMENT_STORAGE_PROVIDER": "s3",
                "R2_BUCKET": "documents",
                "R2_REGION": "auto",
                "R2_ACCESS_KEY_ID": "key",
                "R2_SECRET_ACCESS_KEY": "secret",
                "R2_ENDPOINT_URL": "https://example.r2.cloudflarestorage.com",
            },
            clear=False,
        ):
            storage_service.delete_document_object("uploads/test.pdf")

        fake_client.delete_object.assert_called_once_with(
            Bucket="documents",
            Key="uploads/test.pdf",
        )
        sys.modules.pop("boto3", None)

    def test_storage_health_flags_cloud_mode(self):
        with patch.dict(
            os.environ,
            {
                "DOCUMENT_STORAGE_PROVIDER": "s3",
                "R2_BUCKET": "documents",
            },
            clear=False,
        ):
            self.assertTrue(storage_service.is_cloud_storage_enabled())
            self.assertEqual(storage_service.storage_bucket(), "documents")

    def test_placeholder_cloud_configuration_is_rejected(self):
        with patch.dict(
            os.environ,
            {
                "DOCUMENT_STORAGE_PROVIDER": "s3",
                "R2_BUCKET": "your-r2-bucket",
                "R2_ENDPOINT_URL": "https://<account-id>.r2.cloudflarestorage.com",
            },
            clear=False,
        ):
            with self.assertRaisesRegex(ValueError, "placeholder"):
                storage_service.validate_cloud_storage_configuration()


if __name__ == "__main__":
    unittest.main()
