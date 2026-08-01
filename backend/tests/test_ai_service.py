import json
import os
import unittest
from unittest.mock import MagicMock, patch

os.environ.setdefault("ENVIRONMENT", "development")

from app.services import ai_service


class AiServiceTests(unittest.TestCase):
    def test_generate_with_gemini_reads_candidate_text(self):
        response = MagicMock()
        response.read.return_value = json.dumps(
            {
                "candidates": [
                    {
                        "content": {
                            "parts": [
                                {"text": "Compliance response"},
                            ]
                        }
                    }
                ]
            }
        ).encode("utf-8")
        context_manager = MagicMock()
        context_manager.__enter__.return_value = response

        with (
            patch.object(ai_service, "GEMINI_API_KEY", "test-key"),
            patch.object(
                ai_service.request,
                "urlopen",
                return_value=context_manager,
            ) as urlopen,
        ):
            result = ai_service.generate_with_gemini("Review this policy")

        api_request = urlopen.call_args.args[0]
        payload = json.loads(api_request.data.decode("utf-8"))

        self.assertEqual(result, "Compliance response")
        self.assertEqual(
            payload["contents"][0]["parts"][0]["text"],
            "Review this policy",
        )

    def test_generate_with_gemini_requires_api_key(self):
        with patch.object(ai_service, "GEMINI_API_KEY", ""):
            with self.assertRaisesRegex(RuntimeError, "GEMINI_API_KEY"):
                ai_service.generate_with_gemini("Review this policy")


if __name__ == "__main__":
    unittest.main()
