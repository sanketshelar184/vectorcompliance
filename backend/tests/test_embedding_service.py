import json
import math
import os
import unittest
from unittest.mock import MagicMock, patch

os.environ.setdefault("ENVIRONMENT", "development")

from app.services import embedding_service


class EmbeddingServiceTests(unittest.TestCase):
    def test_generate_embedding_uses_gemini_retrieval_config(self):
        response = MagicMock()
        response.read.return_value = json.dumps(
            {
                "embedding": {
                    "values": [3.0, 4.0],
                }
            }
        ).encode("utf-8")
        context_manager = MagicMock()
        context_manager.__enter__.return_value = response

        with (
            patch.object(embedding_service, "GEMINI_API_KEY", "test-key"),
            patch.object(embedding_service, "EMBEDDING_DIMENSIONS", 2),
            patch.object(
                embedding_service.request,
                "urlopen",
                return_value=context_manager,
            ) as urlopen,
        ):
            result = embedding_service.generate_embedding(
                "security policy",
                task_type="RETRIEVAL_QUERY",
            )

        api_request = urlopen.call_args.args[0]
        payload = json.loads(api_request.data.decode("utf-8"))

        self.assertEqual(payload["taskType"], "RETRIEVAL_QUERY")
        self.assertEqual(payload["outputDimensionality"], 2)
        self.assertEqual(len(result), 2)
        self.assertAlmostEqual(math.sqrt(sum(value * value for value in result)), 1.0)

    def test_generate_embedding_requires_api_key(self):
        with patch.object(embedding_service, "GEMINI_API_KEY", ""):
            with self.assertRaisesRegex(RuntimeError, "GEMINI_API_KEY"):
                embedding_service.generate_embedding("security policy")


if __name__ == "__main__":
    unittest.main()
