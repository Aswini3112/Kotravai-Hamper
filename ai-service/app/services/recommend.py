"""
Feature 1: Product Recommendation Service.
Fetches real products, filters by constraints, scores, and returns top results.
"""
import logging
from typing import List
from app.models import (
    RecommendRequest, RecommendResponse, RecommendedProduct
)
from app.services.catalogue import fetch_products
from app.services.scoring import score_products, build_reason

logger = logging.getLogger(__name__)

TOP_N = 8  # Maximum recommendations to return


async def get_recommendations(req: RecommendRequest) -> RecommendResponse:
    """
    Main recommendation entry point.

    Pipeline:
      1. Fetch live product catalogue (cached)
      2. Hard-filter: in-stock, active, within budget, min-qty compatible
      3. Optionally filter by preferred category and eco flags
      4. Score with weighted algorithm
      5. Return top-N with explanations
    """
    # ── 1. Fetch catalogue ────────────────────────────────────────────────────
    all_products = await fetch_products(
        in_stock_only=True,
        category_slug=req.preferredCategory or None,
        ecofriendly_only=req.sustainability,
    )

    if not all_products:
        logger.warning("No products returned from catalogue service")
        return RecommendResponse(
            success=True,
            recommendations=[],
            totalFound=0,
            appliedFilters=_build_filter_summary(req),
        )

    # ── 2. Hard-filter: price and minimum-order-quantity ──────────────────────
    # Budget per item is the budget for the whole hamper, so each individual
    # product must be <= budget (we allow single-product hampers too)
    budget_per_item = req.budget
    eligible = [
        p for p in all_products
        if p.effective_price(req.quantity) <= budget_per_item
        and p.minimumQuantity <= req.quantity
    ]

    logger.info(
        f"Catalogue: {len(all_products)} products total, "
        f"{len(eligible)} eligible after price/stock filter"
    )

    if not eligible:
        # Relax: try without min-qty constraint
        eligible = [
            p for p in all_products
            if p.effective_price(req.quantity) <= budget_per_item
        ]

    # ── 3. Score ──────────────────────────────────────────────────────────────
    scored = score_products(
        products=eligible,
        budget_per_item=budget_per_item,
        occasion=req.occasion,
        recipient_type=req.recipientType,
        prefer_sustainability=req.sustainability,
    )

    # ── 4. Build response items ───────────────────────────────────────────────
    recommendations: List[RecommendedProduct] = []
    for product, score, breakdown in scored[:TOP_N]:
        reason = build_reason(
            product=product,
            score=score,
            breakdown=breakdown,
            occasion=req.occasion,
            budget_per_item=budget_per_item,
            recipient_type=req.recipientType,
        )
        recommendations.append(
            RecommendedProduct(
                id=product.id,
                name=product.name,
                image=product.image,
                basePrice=product.effective_price(req.quantity),
                categoryName=product.categoryName,
                tags=product.tags,
                sustainability=product.sustainability,
                score=score,
                scoreBreakdown=breakdown,
                reason=reason,
            )
        )

    return RecommendResponse(
        success=True,
        recommendations=recommendations,
        totalFound=len(eligible),
        appliedFilters=_build_filter_summary(req),
    )


def _build_filter_summary(req: RecommendRequest) -> dict:
    return {
        "budget":           req.budget,
        "quantity":         req.quantity,
        "occasion":         req.occasion,
        "recipientType":    req.recipientType,
        "preferredCategory":req.preferredCategory,
        "sustainabilityOnly": req.sustainability,
    }
