import json
import unittest
from unittest.mock import patch
from urllib import error

from app.services.brevo_email_service import send_brevo_email


class FakeHTTPError(error.HTTPError):
    def __init__(self, code=400, reason="Bad Request", body=b'{"message":"invalid sender"}'):
        super().__init__(
            url="https://api.brevo.com/v3/smtp/email",
            code=code,
            msg=reason,
            hdrs=None,
            fp=None,
        )
        self._body = body

    def read(self):
        return self._body


class BrevoEmailServiceTests(unittest.TestCase):
    @patch("app.services.brevo_email_service.BREVO_API_KEY", "test-key")
    @patch("app.services.brevo_email_service.BREVO_SENDER_EMAIL", "sender@example.com")
    @patch("app.services.brevo_email_service.BREVO_SENDER_NAME", "VectorCompliance AI")
    @patch("app.services.brevo_email_service.request.urlopen")
    def test_send_brevo_email_surfaces_http_error(self, mock_urlopen):
        mock_urlopen.side_effect = FakeHTTPError()

        with self.assertRaises(RuntimeError) as ctx:
            send_brevo_email(
                to_email="user@example.com",
                to_name="User",
                subject="Verify your email",
                html_content="<p>Hi</p>",
            )

        self.assertIn("status=400", str(ctx.exception))
        self.assertIn("invalid sender", str(ctx.exception))


if __name__ == "__main__":
    unittest.main()
