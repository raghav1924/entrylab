import unittest
from fastapi.testclient import TestClient
from backend.main import app


class TestEntryLabAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_and_list_presets(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        res = self.client.get("/api/presets")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 2)

    def test_create_and_delete_preset(self):
        payload = {
            "id": "custom-test-1",
            "name": "Test Toast",
            "kind": "toast",
            "durationMs": 300,
            "exitDurationMs": 200,
            "easing": "ease-out",
            "allowDiscrete": True,
            "startingStyle": True,
            "interpolateSize": True,
            "calcSizeOffsetPx": 0,
            "startScale": 0.95,
            "startTranslateY": 12,
            "startBlurPx": 0,
        }
        created = self.client.post("/api/presets", json=payload)
        self.assertEqual(created.status_code, 201)
        deleted = self.client.delete("/api/presets/custom-test-1")
        self.assertEqual(deleted.status_code, 200)


if __name__ == "__main__":
    unittest.main()
