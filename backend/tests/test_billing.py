import json
import os
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("USE_LOCAL_SQLITE", "true")

from app.api import billing


class BillingTests(unittest.TestCase):
    def test_starter_order_uses_us_dollars_and_cents(self):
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


if __name__ == "__main__":
    unittest.main()
