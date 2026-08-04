import json
import os
import unittest
from io import BytesIO
from types import SimpleNamespace
from urllib.error import HTTPError
from unittest.mock import MagicMock, patch

os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("USE_LOCAL_SQLITE", "true")

from app.api import billing


class BillingTests(unittest.TestCase):
    def test_starter_order_uses_configured_currency_and_minor_units(self):
        response = MagicMock()
        response.read.return_value = json.dumps(
            {
                "id": "order_test",
                "amount": 2900,
                "currency": "USD",
            }
        ).encode("utf-8")
        context_manager = MagicMock()
        context_manager.__enter__.return_value = response
        current_user = SimpleNamespace(
            id=7,
            email="billing@example.com",
        )

        with (
            patch.object(billing, "RAZORPAY_KEY_ID", "rzp_test_key"),
            patch.object(billing, "RAZORPAY_KEY_SECRET", "test-secret"),
            patch.object(billing, "RAZORPAY_CURRENCY", "USD"),
            patch.object(
                billing.urllib_request,
                "urlopen",
                return_value=context_manager,
            ) as urlopen,
        ):
            result = billing.create_razorpay_order(
                billing.RazorpayOrderRequest(plan_tier="starter"),
                current_user=current_user,
            )

        api_request = urlopen.call_args.args[0]
        payload = json.loads(api_request.data.decode("utf-8"))

        self.assertEqual(payload["amount"], 2900)
        self.assertEqual(payload["currency"], "USD")
        self.assertEqual(result["currency"], "USD")

    def test_starter_order_uses_inr_for_domestic_payments(self):
        response = MagicMock()
        response.read.return_value = json.dumps(
            {
                "id": "order_test",
                "amount": 263000,
                "currency": "INR",
            }
        ).encode("utf-8")
        context_manager = MagicMock()
        context_manager.__enter__.return_value = response
        current_user = SimpleNamespace(id=7, email="billing@example.com")

        with (
            patch.object(billing, "RAZORPAY_KEY_ID", "rzp_test_key"),
            patch.object(billing, "RAZORPAY_KEY_SECRET", "test-secret"),
            patch.object(billing, "RAZORPAY_CURRENCY", "INR"),
            patch.object(
                billing.urllib_request,
                "urlopen",
                return_value=context_manager,
            ) as urlopen,
        ):
            result = billing.create_razorpay_order(
                billing.RazorpayOrderRequest(plan_tier="starter"),
                current_user=current_user,
            )

        payload = json.loads(urlopen.call_args.args[0].data.decode("utf-8"))
        self.assertEqual(payload["amount"], 263000)
        self.assertEqual(payload["currency"], "INR")
        self.assertEqual(result["currency"], "INR")

    def test_razorpay_error_description_is_preserved(self):
        exc = HTTPError(
            url="https://api.razorpay.com/v1/orders",
            code=400,
            msg="Bad Request",
            hdrs={},
            fp=BytesIO(
                json.dumps(
                    {
                        "error": {
                            "code": "BAD_REQUEST_ERROR",
                            "description": "International payments are not enabled.",
                        }
                    }
                ).encode("utf-8")
            ),
        )

        self.assertEqual(
            billing._read_http_error_detail(exc),
            "International payments are not enabled.",
        )


if __name__ == "__main__":
    unittest.main()
