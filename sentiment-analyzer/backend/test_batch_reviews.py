import io
import unittest

import app as backend_app


class ReviewBatchTests(unittest.TestCase):
    def setUp(self):
        backend_app.app.config["TESTING"] = True
        self.client = backend_app.app.test_client()

    def test_csv_upload_accepts_xquik_tweet_text_alias(self):
        csv_file = io.BytesIO(
            b"Tweet Text,Tweet Created At\n"
            b"Great product update,2026-07-05\n"
            b",2026-07-05\n"
            b"Great product update,2026-07-05\n"
            b"Support felt slow,2026-07-05\n"
        )

        response = self.client.post(
            "/api/reviews/batch",
            data={"product": "Xquik Export", "file": (csv_file, "xquik.csv")},
            content_type="multipart/form-data",
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertEqual(payload["total_reviews"], 2)
        self.assertEqual(
            [row["text"] for row in payload["reviews"]],
            ["Great product update", "Support felt slow"],
        )

    def test_json_rows_report_missing_text(self):
        response = self.client.post(
            "/api/reviews/batch",
            json={"rows": [{"score": 5}]},
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("review text", response.get_json()["error"])


if __name__ == "__main__":
    unittest.main()
