"""
Integration tests for the Kotravai Hamper AI Service endpoints.
Run with: pytest tests/ -v

These tests use FastAPI's TestClient (synchronous) and mock the catalogue
service so they don't require a live MongoDB or Express backend.
"""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app
from app.models import Product, SustainabilityFlags, Category

# ── Shared test data ──────────────────────────────────────────────────────────

MOCK_PRODUCTS = [
    Product(
        **{
            "_id": "prod001",
            "name": "Bamboo Wellness Kit",
            "description": "A premium eco kit with bamboo mug and cotton pouch.",
            "category": "cat001",
            "categoryName": "Eco-Friendly Hampers",
            "basePrice": 850.0,
            "minimumQuantity": 25,
            "stockQuantity": 240,
            "image": "https://images.unsplash.com/photo-1556228578?w=600",
            "images": [],
            "tags": ["bamboo", "wellness", "eco", "popular"],
            "sustainability": SustainabilityFlags(
                ecofriendly=True, recyclable=True, carbonNeutral=False, fairTrade=False
            ),
            "customizationOptions": [],
            "bulkPricing": [],
            "orderCount": 92,
            "isActive": True,
        }
    ),
    Product(
        **{
            "_id": "prod002",
            "name": "Artisan Seed Paper Notebook",
            "description": "Handcrafted notebook with plantable seed-paper cover.",
            "category": "cat002",
            "categoryName": "Sustainable Stationery",
            "basePrice": 320.0,
            "minimumQuantity": 50,
            "stockQuantity": 580,
            "image": "https://images.unsplash.com/photo-1512820790803?w=600",
            "images": [],
            "tags": ["stationery", "sustainable", "unique"],
            "sustainability": SustainabilityFlags(
                ecofriendly=True, recyclable=True, carbonNeutral=False, fairTrade=False
            ),
            "customizationOptions": [],
            "bulkPricing": [],
            "orderCount": 87,
            "isActive": True,
        }
    ),
    Product(
        **{
            "_id": "prod003",
            "name": "Executive Leather Journal Set",
            "description": "Vegetable-tanned leather journal with recycled paper.",
            "category": "cat003",
            "categoryName": "Executive Gifts",
            "basePrice": 1850.0,
            "minimumQuantity": 10,
            "stockQuantity": 60,
            "image": "https://images.unsplash.com/photo-1544816565?w=600",
            "images": [],
            "tags": ["executive", "premium", "leather", "journal"],
            "sustainability": SustainabilityFlags(
                ecofriendly=False, recyclable=True, carbonNeutral=False, fairTrade=False
            ),
            "customizationOptions": [],
            "bulkPricing": [],
            "orderCount": 82,
            "isActive": True,
        }
    ),
    Product(
        **{
            "_id": "prod004",
            "name": "Copper Infused Sipper Bottle",
            "description": "750ml copper-lined stainless steel bottle with gift box.",
            "category": "cat004",
            "categoryName": "Personalised Accessories",
            "basePrice": 695.0,
            "minimumQuantity": 30,
            "stockQuantity": 180,
            "image": "https://images.unsplash.com/photo-1602143407?w=600",
            "images": [],
            "tags": ["bottle", "copper", "premium", "bestseller"],
            "sustainability": SustainabilityFlags(
                ecofriendly=False, recyclable=True, carbonNeutral=False, fairTrade=False
            ),
            "customizationOptions": [],
            "bulkPricing": [],
            "orderCount": 95,
            "isActive": True,
        }
    ),
]

MOCK_CATEGORIES = [
    Category(**{"_id": "cat001", "name": "Eco-Friendly Hampers", "slug": "eco-hampers", "icon": "🌿", "isActive": True, "sortOrder": 1}),
    Category(**{"_id": "cat002", "name": "Sustainable Stationery", "slug": "stationery",  "icon": "📓", "isActive": True, "sortOrder": 2}),
    Category(**{"_id": "cat003", "name": "Executive Gifts",        "slug": "executive",   "icon": "✨", "isActive": True, "sortOrder": 3}),
    Category(**{"_id": "cat004", "name": "Personalised Accessories","slug": "accessories", "icon": "🎁", "isActive": True, "sortOrder": 4}),
]


@pytest.fixture
def client():
    """TestClient with mocked catalogue fetch."""
    with patch(
        "app.services.catalogue._refresh_cache",
        new_callable=AsyncMock
    ) as mock_refresh:
        # Pre-fill the cache so fetch_products returns our test data
        from app.services import catalogue
        catalogue._cache.update(MOCK_PRODUCTS, MOCK_CATEGORIES)
        with TestClient(app) as c:
            yield c


# ── Health check ──────────────────────────────────────────────────────────────

class TestHealth:
    def test_health_ok(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        body = resp.json()
        assert body["success"] is True
        assert body["status"] == "ok"
        assert "catalogue" in body
        assert body["catalogue"]["productsLoaded"] == len(MOCK_PRODUCTS)

    def test_health_has_llm_info(self, client):
        resp = client.get("/health")
        body = resp.json()
        assert "llm" in body
        assert "provider" in body["llm"]
        assert body["llm"]["provider"] == "Groq"


# ── Recommend ─────────────────────────────────────────────────────────────────

class TestRecommend:
    PAYLOAD = {
        "budget": 1200,
        "quantity": 50,
        "occasion": "employee onboarding",
        "recipientType": "employee",
        "sustainability": False,
    }

    def test_recommend_returns_200(self, client):
        resp = client.post("/ai/recommend", json=self.PAYLOAD)
        assert resp.status_code == 200

    def test_recommend_success_flag(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        assert body["success"] is True

    def test_recommend_has_recommendations_list(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        assert "recommendations" in body
        assert isinstance(body["recommendations"], list)

    def test_recommend_respects_budget(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        for rec in body["recommendations"]:
            assert rec["basePrice"] <= self.PAYLOAD["budget"], (
                f"{rec['name']} price ₹{rec['basePrice']} exceeds budget ₹{self.PAYLOAD['budget']}"
            )

    def test_recommend_has_score_between_0_and_1(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        for rec in body["recommendations"]:
            assert 0.0 <= rec["score"] <= 1.0, f"Score {rec['score']} out of range"

    def test_recommend_has_score_breakdown(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        for rec in body["recommendations"]:
            assert "scoreBreakdown" in rec
            assert len(rec["scoreBreakdown"]) > 0

    def test_recommend_has_human_readable_reason(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        for rec in body["recommendations"]:
            assert rec["reason"]
            assert len(rec["reason"]) > 10

    def test_recommend_sustainability_filter(self, client):
        payload = {**self.PAYLOAD, "sustainability": True}
        body = client.post("/ai/recommend", json=payload).json()
        for rec in body["recommendations"]:
            assert rec["sustainability"]["ecofriendly"] is True, (
                f"{rec['name']} is not eco-friendly but sustainability filter was set"
            )

    def test_recommend_sorted_by_score_desc(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        scores = [r["score"] for r in body["recommendations"]]
        assert scores == sorted(scores, reverse=True), "Recommendations not sorted by score"

    def test_recommend_missing_budget_returns_422(self, client):
        resp = client.post("/ai/recommend", json={"quantity": 50, "occasion": "diwali"})
        assert resp.status_code == 422

    def test_recommend_applied_filters_in_response(self, client):
        body = client.post("/ai/recommend", json=self.PAYLOAD).json()
        assert "appliedFilters" in body
        assert body["appliedFilters"]["budget"] == self.PAYLOAD["budget"]


# ── Generate Hampers ──────────────────────────────────────────────────────────

class TestGenerateHampers:
    PAYLOAD = {
        "budget": 1500,
        "quantity": 100,
        "occasion": "diwali",
        "recipientType": "employee",
        "sustainability": False,
    }

    def test_generate_returns_200(self, client):
        resp = client.post("/ai/generate-hampers", json=self.PAYLOAD)
        assert resp.status_code == 200

    def test_generate_has_up_to_3_tiers(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        assert 1 <= len(body["hampers"]) <= 3

    def test_generate_tier_names(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        tiers = {h["tier"] for h in body["hampers"]}
        assert tiers.issubset({"budget", "balanced", "premium"})

    def test_generate_costs_within_budget(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        for hamper in body["hampers"]:
            assert hamper["totalCost"] <= self.PAYLOAD["budget"], (
                f"Tier '{hamper['tier']}' costs ₹{hamper['totalCost']} > budget ₹{self.PAYLOAD['budget']}"
            )

    def test_generate_has_sustainability_score(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        for hamper in body["hampers"]:
            assert 0 <= hamper["sustainabilityScore"] <= 100

    def test_generate_has_ai_explanation(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        for hamper in body["hampers"]:
            assert len(hamper["aiExplanation"]) > 20

    def test_generate_items_are_real_products(self, client):
        body = client.post("/ai/generate-hampers", json=self.PAYLOAD).json()
        catalogue_ids = {p.id for p in MOCK_PRODUCTS}
        for hamper in body["hampers"]:
            for item in hamper["items"]:
                assert item["id"] in catalogue_ids, (
                    f"Item {item['id']} not in catalogue"
                )


# ── Chat ──────────────────────────────────────────────────────────────────────

class TestChat:
    def test_chat_returns_200(self, client):
        resp = client.post("/ai/chat", json={"message": "Hello, I need help with gifts"})
        assert resp.status_code == 200

    def test_chat_has_response_field(self, client):
        body = client.post("/ai/chat", json={"message": "I need eco gifts for Diwali"}).json()
        assert "response" in body
        assert len(body["response"]) > 5

    def test_chat_handles_empty_history(self, client):
        body = client.post("/ai/chat", json={
            "message": "What eco gifts do you have?",
            "history": [],
        }).json()
        assert body["response"]

    def test_chat_handles_history(self, client):
        body = client.post("/ai/chat", json={
            "message": "What about ₹800 budget?",
            "history": [
                {"role": "user", "content": "I need Diwali gifts"},
                {"role": "assistant", "content": "Sure! What's your budget?"},
            ],
        }).json()
        assert body["response"]

    def test_chat_missing_message_returns_422(self, client):
        resp = client.post("/ai/chat", json={"history": []})
        assert resp.status_code == 422

    def test_chat_extracts_context_when_possible(self, client):
        body = client.post("/ai/chat", json={
            "message": "I need 100 eco hampers for Diwali at ₹1200 budget"
        }).json()
        # extractedContext may be None if LLM key not set (regex fallback)
        # but the response itself should always exist
        assert "response" in body


# ── Sustainability Scoring ────────────────────────────────────────────────────

class TestSustainabilityScore:
    def test_score_returns_200(self, client):
        resp = client.post("/ai/sustainability-score", json={"productIds": ["prod001"]})
        assert resp.status_code == 200

    def test_score_success_flag(self, client):
        body = client.post("/ai/sustainability-score", json={"productIds": ["prod001"]}).json()
        assert body["success"] is True

    def test_score_range(self, client):
        body = client.post("/ai/sustainability-score", json={
            "productIds": ["prod001", "prod002", "prod003"]
        }).json()
        for item in body["scores"]:
            assert 0.0 <= item["score"] <= 100.0, f"Score {item['score']} out of range"

    def test_score_has_breakdown(self, client):
        body = client.post("/ai/sustainability-score", json={"productIds": ["prod001"]}).json()
        score = body["scores"][0]
        assert "breakdown" in score
        assert len(score["breakdown"]) > 0

    def test_score_has_badges(self, client):
        body = client.post("/ai/sustainability-score", json={"productIds": ["prod001"]}).json()
        score = body["scores"][0]
        assert "badges" in score
        assert isinstance(score["badges"], list)
        # prod001 has ecofriendly=True and recyclable=True
        assert "Eco-Friendly" in score["badges"]
        assert "Recyclable"   in score["badges"]

    def test_score_has_explanation_text(self, client):
        body = client.post("/ai/sustainability-score", json={"productIds": ["prod001"]}).json()
        score = body["scores"][0]
        assert len(score["explanation"]) > 20

    def test_non_eco_product_scores_lower(self, client):
        body = client.post("/ai/sustainability-score", json={
            "productIds": ["prod001", "prod003"]
        }).json()
        scores = {s["id"]: s["score"] for s in body["scores"]}
        # prod001 (eco+recyclable) should score higher than prod003 (recyclable only)
        assert scores["prod001"] > scores["prod003"]

    def test_score_unknown_product(self, client):
        body = client.post("/ai/sustainability-score", json={"productIds": ["nonexistent"]}).json()
        assert body["success"] is True
        assert body["scores"][0]["score"] == 0.0

    def test_score_empty_list_returns_422(self, client):
        resp = client.post("/ai/sustainability-score", json={"productIds": []})
        assert resp.status_code == 422
