"""
Transparent weighted scoring engine for product recommendations.

Dimensions and default weights:
  budget_fit       0.35  — how well price fits remaining budget
  sustainability   0.20  — sustainability flag count / 4
  occasion_match   0.20  — tag / description overlap with occasion keywords
  popularity       0.15  — normalised orderCount across the catalogue
  recipient_match  0.10  — tag overlap with recipient-type keywords

All dimension scores are 0–1; the final composite score is also 0–1.
"""
import logging
import re
from typing import Dict, List, Optional, Tuple
import numpy as np
from app.models import Product

logger = logging.getLogger(__name__)

# ─── Occasion keyword mapping ─────────────────────────────────────────────────
OCCASION_KEYWORDS: Dict[str, List[str]] = {
    "diwali":      ["diwali", "festive", "festival", "clay", "diyas", "candle", "seasonal"],
    "christmas":   ["christmas", "festive", "seasonal", "celebration"],
    "holi":        ["holi", "festive", "seasonal", "colorful"],
    "eid":         ["eid", "festive", "celebration"],
    "new year":    ["new year", "celebration", "festive"],
    "employee":    ["welcome", "onboarding", "employee", "new joiner", "kit"],
    "onboarding":  ["welcome", "onboarding", "employee", "new joiner", "kit"],
    "farewell":    ["premium", "executive", "leather", "journal", "memorable"],
    "birthday":    ["personal", "artisan", "handmade", "unique"],
    "anniversary": ["premium", "executive", "leather", "luxury"],
    "client":      ["executive", "premium", "leather", "professional", "branded"],
    "corporate":   ["professional", "branded", "logo", "executive", "bulk"],
    "appreciation":["wellness", "eco", "sustainable", "premium"],
    "conference":  ["stationery", "notebook", "pen", "branded", "professional"],
    "generic":     [],  # no keyword boost
}

# ─── Recipient keyword mapping ─────────────────────────────────────────────────
RECIPIENT_KEYWORDS: Dict[str, List[str]] = {
    "employee":  ["wellness", "welcome", "eco", "bamboo", "notebook", "tote"],
    "client":    ["premium", "executive", "leather", "branded", "professional"],
    "executive": ["premium", "executive", "leather", "luxury", "journal", "bag"],
    "vendor":    ["professional", "branded", "practical", "useful"],
    "generic":   [],
}


def score_products(
    products: List[Product],
    budget_per_item: float,
    occasion: str,
    recipient_type: str = "employee",
    prefer_sustainability: bool = False,
    weights: Optional[Dict[str, float]] = None,
) -> List[Tuple[Product, float, Dict[str, float]]]:
    """
    Score every product in the catalogue and return a ranked list.

    Args:
        products:              Filtered product list (stock > 0, etc.)
        budget_per_item:       Max price per product item
        occasion:              Occasion string from request
        recipient_type:        Recipient type string from request
        prefer_sustainability: Boost sustainability weight if True
        weights:               Override default dimension weights

    Returns:
        List of (product, composite_score, score_breakdown) tuples,
        sorted by composite_score descending.
    """
    if not products:
        return []

    # ── Adjust weights based on user preferences ──────────────────────────────
    w = {
        "budget_fit":      0.35,
        "sustainability":  0.20,
        "occasion_match":  0.20,
        "popularity":      0.15,
        "recipient_match": 0.10,
    }
    if weights:
        w.update(weights)

    if prefer_sustainability:
        # Shift 10 percentage points from budget_fit into sustainability
        w["budget_fit"]     -= 0.10
        w["sustainability"] += 0.10

    # ── Pre-compute max order count for normalisation ──────────────────────────
    max_order_count = max((p.orderCount for p in products), default=1) or 1

    # ── Gather occasion and recipient keyword sets ────────────────────────────
    occ_key = _normalise_key(occasion, OCCASION_KEYWORDS)
    occ_keywords = set(OCCASION_KEYWORDS.get(occ_key, []))

    rec_key = _normalise_key(recipient_type, RECIPIENT_KEYWORDS)
    rec_keywords = set(RECIPIENT_KEYWORDS.get(rec_key, []))

    results: List[Tuple[Product, float, Dict[str, float]]] = []

    for product in products:
        breakdown: Dict[str, float] = {}

        # 1. Budget fit — Gaussian curve centred at 80% of budget
        #    Score = 1 at 80% of budget, falls off toward 0% and 100%
        price_ratio = product.basePrice / budget_per_item if budget_per_item > 0 else 1.0
        if price_ratio > 1.0:
            breakdown["budget_fit"] = 0.0           # over budget → excluded later
        else:
            # Reward products at ~70–90% of budget (best value), penalise very cheap
            breakdown["budget_fit"] = float(np.exp(-3.0 * (price_ratio - 0.80) ** 2))

        # 2. Sustainability — count of True flags out of 4
        s = product.sustainability
        flag_count = sum([s.ecofriendly, s.recyclable, s.carbonNeutral, s.fairTrade])
        breakdown["sustainability"] = round(flag_count / 4.0, 4)

        # 3. Occasion match — Jaccard overlap between product tokens and occasion keywords
        prod_tokens = _tokenise(
            f"{product.name} {' '.join(product.tags)} {product.description}"
        )
        breakdown["occasion_match"] = _jaccard(prod_tokens, occ_keywords) if occ_keywords else 0.5

        # 4. Popularity — normalised orderCount
        breakdown["popularity"] = round(product.orderCount / max_order_count, 4)

        # 5. Recipient match
        breakdown["recipient_match"] = _jaccard(prod_tokens, rec_keywords) if rec_keywords else 0.5

        # ── Composite weighted score ──────────────────────────────────────────
        composite = sum(w[k] * breakdown[k] for k in w)
        composite = round(min(max(composite, 0.0), 1.0), 4)

        results.append((product, composite, breakdown))

    # Sort descending by composite score
    results.sort(key=lambda x: x[1], reverse=True)
    return results


def build_reason(
    product: Product,
    score: float,
    breakdown: Dict[str, float],
    occasion: str,
    budget_per_item: float,
    recipient_type: str,
) -> str:
    """Generate a concise, transparent explanation for a recommendation."""
    parts: List[str] = []

    # Budget context
    pct_of_budget = round(product.basePrice / budget_per_item * 100) if budget_per_item else 0
    parts.append(f"Priced at ₹{product.basePrice:,.0f} ({pct_of_budget}% of your ₹{budget_per_item:,.0f} budget)")

    # Sustainability badges
    s = product.sustainability
    badges = [
        label for flag, label in [
            (s.ecofriendly,   "eco-friendly"),
            (s.recyclable,    "recyclable"),
            (s.carbonNeutral, "carbon-neutral"),
            (s.fairTrade,     "fair-trade"),
        ] if flag
    ]
    if badges:
        parts.append(f"Sustainability: {', '.join(badges)}")

    # Occasion alignment
    if breakdown.get("occasion_match", 0) >= 0.3:
        parts.append(f"Strong match for {occasion} gifting based on product tags")

    # Popularity
    if breakdown.get("popularity", 0) >= 0.7:
        parts.append(f"Highly popular ({product.orderCount} orders)")
    elif breakdown.get("popularity", 0) >= 0.4:
        parts.append(f"Well-regarded with {product.orderCount} orders")

    # Category
    if product.categoryName:
        parts.append(f"Category: {product.categoryName}")

    return " · ".join(parts)


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _tokenise(text: str) -> set:
    """Lowercase word tokens from a text string."""
    return set(re.findall(r"[a-z]+", text.lower()))


def _jaccard(a: set, b: set) -> float:
    if not a or not b:
        return 0.0
    intersection = len(a & b)
    union = len(a | b)
    return round(intersection / union, 4) if union else 0.0


def _normalise_key(value: str, mapping: Dict[str, List[str]]) -> str:
    """Find the closest key in a keyword mapping, default 'generic'."""
    value_lower = value.lower()
    for key in mapping:
        if key in value_lower or value_lower in key:
            return key
    return "generic"
