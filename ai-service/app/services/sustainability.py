"""
Feature 4: Sustainability Scoring Service.
Scores are calculated exclusively from verified product attributes in the DB.
No certifications, materials, or labels are invented.
"""
import logging
from typing import Dict, List
from app.models import (
    Product, SustainabilityScoreRequest, SustainabilityScoreResponse,
    ProductSustainabilityScore
)
from app.services.catalogue import get_product_by_id

logger = logging.getLogger(__name__)

# ── Dimension weights (must sum to 100) ──────────────────────────────────────
WEIGHTS = {
    "ecofriendly":   35,   # Explicitly flagged as eco-friendly
    "recyclable":    25,   # Recyclable materials
    "carbonNeutral": 25,   # Carbon-neutral production/shipping
    "fairTrade":     15,   # Fair trade certified
}

assert sum(WEIGHTS.values()) == 100, "Sustainability weights must sum to 100"

# ── Tag-based bonus keywords (from real product tags field in DB) ─────────────
# Small bonus (up to 5 points) derived from product tags — no invented data.
TAG_BONUSES: Dict[str, float] = {
    "eco":          2.0,
    "organic":      2.0,
    "sustainable":  2.0,
    "bamboo":       1.5,
    "recycled":     1.5,
    "handmade":     1.0,
    "natural":      1.0,
    "plantable":    1.5,
    "minimal":      1.0,
    "artisan":      1.0,
    "zero-waste":   2.0,
    "reusable":     1.5,
    "biodegradable":2.0,
}
MAX_TAG_BONUS = 5.0  # Cap bonus to prevent gaming


async def score_products(req: SustainabilityScoreRequest) -> SustainabilityScoreResponse:
    """
    Calculate sustainability scores for a list of product IDs.
    Only uses verified product attributes from the database — never invents data.
    """
    scores: List[ProductSustainabilityScore] = []

    for product_id in req.productIds:
        product = await get_product_by_id(product_id)

        if not product:
            logger.warning(f"Product {product_id} not found for sustainability scoring")
            scores.append(ProductSustainabilityScore(
                id=product_id,
                name="Unknown Product",
                score=0.0,
                breakdown={},
                badges=[],
                explanation=f"Product ID {product_id} could not be found in the catalogue.",
            ))
            continue

        score = _score_single_product(product)
        scores.append(score)

    return SustainabilityScoreResponse(success=True, scores=scores)


def _score_single_product(product: Product) -> ProductSustainabilityScore:
    """Score a single product from its verified DB attributes."""
    s = product.sustainability
    breakdown: Dict[str, float] = {}

    # ── Core flag scores ──────────────────────────────────────────────────────
    for flag, weight in WEIGHTS.items():
        flag_value = getattr(s, flag, False)
        breakdown[flag] = float(weight) if flag_value else 0.0

    base_score = sum(breakdown.values())  # 0–100

    # ── Tag bonus (capped) ────────────────────────────────────────────────────
    tag_bonus = 0.0
    for tag in product.tags:
        tag_lower = tag.lower()
        for keyword, bonus in TAG_BONUSES.items():
            if keyword in tag_lower:
                tag_bonus += bonus
                break  # One bonus per tag

    tag_bonus = min(tag_bonus, MAX_TAG_BONUS)
    breakdown["tag_bonus"] = round(tag_bonus, 2)

    total_score = min(base_score + tag_bonus, 100.0)

    # ── Earned badges (only from verified data) ───────────────────────────────
    badges: List[str] = []
    if s.ecofriendly:   badges.append("Eco-Friendly")
    if s.recyclable:    badges.append("Recyclable")
    if s.carbonNeutral: badges.append("Carbon Neutral")
    if s.fairTrade:     badges.append("Fair Trade")

    # Tag-derived badges (only keywords that appear in real product.tags)
    if any("bamboo" in t.lower() for t in product.tags):  badges.append("Bamboo Material")
    if any("organic" in t.lower() for t in product.tags): badges.append("Organic")
    if any("handmade" in t.lower() for t in product.tags):badges.append("Handmade")
    if any("plantable" in t.lower() for t in product.tags):badges.append("Plantable")
    if any("recycled" in t.lower() for t in product.tags): badges.append("Recycled")

    # ── Explanation text ──────────────────────────────────────────────────────
    explanation = _build_explanation(product, total_score, badges, breakdown)

    return ProductSustainabilityScore(
        id=product.id,
        name=product.name,
        score=round(total_score, 1),
        breakdown={k: round(v, 2) for k, v in breakdown.items()},
        badges=badges,
        explanation=explanation,
    )


def calculate_hamper_sustainability_score(products: List[Product]) -> float:
    """
    Calculate an aggregate sustainability score for a list of products.
    Used internally by the hamper generator.
    Returns a 0–100 float.
    """
    if not products:
        return 0.0

    scores = [_score_single_product(p).score for p in products]
    return sum(scores) / len(scores)


def _build_explanation(
    product: Product,
    score: float,
    badges: List[str],
    breakdown: Dict[str, float],
) -> str:
    """
    Build a plain-English explanation from verified data only.
    Does not reference any materials or certifications not in the DB schema.
    """
    if score == 0:
        return (
            f"{product.name} does not have verified sustainability attributes "
            f"recorded in our catalogue. This does not mean it is unsustainable, "
            f"only that no data has been confirmed."
        )

    dimensions_earned = [
        dim for dim, val in breakdown.items()
        if dim != "tag_bonus" and val > 0
    ]

    parts = [f"{product.name} earns a sustainability score of {score:.0f}/100."]

    if dimensions_earned:
        dim_names = {
            "ecofriendly":   "eco-friendly production",
            "recyclable":    "recyclable materials",
            "carbonNeutral": "carbon-neutral operations",
            "fairTrade":     "fair-trade sourcing",
        }
        earned_labels = [dim_names.get(d, d) for d in dimensions_earned]
        parts.append(f"Verified attributes: {', '.join(earned_labels)}.")

    if breakdown.get("tag_bonus", 0) > 0:
        parts.append(
            f"Additional recognition from product tags: "
            f"{', '.join(t for t in product.tags if any(k in t.lower() for k in TAG_BONUSES))}."
        )

    if score >= 75:
        parts.append("This is an excellent choice for sustainable gifting.")
    elif score >= 50:
        parts.append("A good sustainable option for corporate gifting.")
    else:
        parts.append("Has some sustainability attributes but room for improvement.")

    return " ".join(parts)
