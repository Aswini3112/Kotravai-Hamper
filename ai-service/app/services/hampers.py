"""
Feature 2: AI Hamper Generator.
Generate three tiers (budget / balanced / premium) from real catalogue.
"""
import logging
from typing import List, Tuple
from app.models import (
    GenerateHampersRequest, GenerateHampersResponse,
    HamperOption, HamperItem, Product
)
from app.services.catalogue import fetch_products
from app.services.scoring import score_products
from app.services.sustainability import calculate_hamper_sustainability_score

logger = logging.getLogger(__name__)


async def generate_hampers(req: GenerateHampersRequest) -> GenerateHampersResponse:
    """
    Generate three hamper options:
      budget    = 50–70% of budget with max sustainability
      balanced  = 70–85% of budget, best overall score blend
      premium   = 85–100% of budget, focus on popularity + quality

    Returns 1–3 hampers depending on what's feasible with stock.
    """
    all_products = await fetch_products(
        in_stock_only=True,
        category_slug=req.preferredCategory or None,
        ecofriendly_only=req.sustainability,
    )

    if not all_products:
        logger.warning("No products for hamper generation")
        return GenerateHampersResponse(
            success=True,
            hampers=[],
            occasion=req.occasion,
            budget=req.budget,
            quantity=req.quantity,
        )

    # Remove products that are individually over budget
    eligible = [
        p for p in all_products
        if p.effective_price(req.quantity) <= req.budget
        and p.minimumQuantity <= req.quantity
    ]

    if not eligible:
        # Relax min-qty constraint
        eligible = [p for p in all_products if p.effective_price(req.quantity) <= req.budget]

    # Score for a baseline ranking
    scored = score_products(
        products=eligible,
        budget_per_item=req.budget,
        occasion=req.occasion,
        recipient_type=req.recipientType,
        prefer_sustainability=req.sustainability,
    )

    hampers: List[HamperOption] = []

    # ── Tier 1: Budget (50–70% of budget, most sustainable) ──────────────────
    budget_hamper = _build_budget_hamper(
        scored=scored,
        target_budget=req.budget,
        quantity=req.quantity,
        occasion=req.occasion,
        message=req.customMessage,
    )
    if budget_hamper:
        hampers.append(budget_hamper)

    # ── Tier 2: Balanced (70–85%, balanced score) ────────────────────────────
    balanced_hamper = _build_balanced_hamper(
        scored=scored,
        target_budget=req.budget,
        quantity=req.quantity,
        occasion=req.occasion,
        message=req.customMessage,
    )
    if balanced_hamper:
        hampers.append(balanced_hamper)

    # ── Tier 3: Premium (85–100%, top popularity) ────────────────────────────
    premium_hamper = _build_premium_hamper(
        scored=scored,
        target_budget=req.budget,
        quantity=req.quantity,
        occasion=req.occasion,
        message=req.customMessage,
    )
    if premium_hamper:
        hampers.append(premium_hamper)

    return GenerateHampersResponse(
        success=True,
        hampers=hampers,
        occasion=req.occasion,
        budget=req.budget,
        quantity=req.quantity,
    )


# ─── Tier builders ───────────────────────────────────────────────────────────

def _build_budget_hamper(
    scored: List[Tuple[Product, float, dict]],
    target_budget: float,
    quantity: int,
    occasion: str,
    message: str = None,
) -> HamperOption:
    """
    Budget tier: 50–70% of budget, prioritise sustainability, pick 1–2 items.
    """
    min_spend = target_budget * 0.50
    max_spend = target_budget * 0.70

    # Sort by sustainability score desc
    candidates = sorted(scored, key=lambda x: x[2].get("sustainability", 0), reverse=True)

    best_combo = _pick_combination(
        candidates=candidates,
        min_spend=min_spend,
        max_spend=max_spend,
        max_items=2,
        quantity=quantity,
    )

    if not best_combo:
        return None

    items, total = best_combo
    sus_score = calculate_hamper_sustainability_score([prod for prod, _, _ in items])

    return HamperOption(
        tier="budget",
        title=f"Budget-Friendly {occasion.title()} Hamper",
        description=(
            f"An eco-conscious hamper combining {len(items)} sustainable products "
            f"within 50–70% of your budget. Great value with minimal environmental impact."
        ),
        items=[_to_hamper_item(prod, 1) for prod, _, _ in items],
        totalCost=round(total, 2),
        budgetLeft=round(target_budget - total, 2),
        sustainabilityScore=round(sus_score, 1),
        aiExplanation=(
            f"This hamper is optimised for maximum sustainability at minimal cost. "
            f"Each product scores high on eco-friendliness ({sus_score:.0f}/100). "
            f"You save ₹{(target_budget - total):,.0f} for custom branding or additional gifts."
        ),
    )


def _build_balanced_hamper(
    scored: List[Tuple[Product, float, dict]],
    target_budget: float,
    quantity: int,
    occasion: str,
    message: str = None,
) -> HamperOption:
    """
    Balanced tier: 70–85%, 2–3 items, optimised composite score.
    """
    min_spend = target_budget * 0.70
    max_spend = target_budget * 0.85

    # Use overall composite score
    candidates = sorted(scored, key=lambda x: x[1], reverse=True)

    best_combo = _pick_combination(
        candidates=candidates,
        min_spend=min_spend,
        max_spend=max_spend,
        max_items=3,
        quantity=quantity,
    )

    if not best_combo:
        return None

    items, total = best_combo
    sus_score = calculate_hamper_sustainability_score([prod for prod, _, _ in items])

    return HamperOption(
        tier="balanced",
        title=f"Balanced {occasion.title()} Hamper",
        description=(
            f"A well-rounded hamper with {len(items)} carefully selected products that "
            f"balance quality, sustainability, and budget efficiency."
        ),
        items=[_to_hamper_item(prod, 1) for prod, _, _ in items],
        totalCost=round(total, 2),
        budgetLeft=round(target_budget - total, 2),
        sustainabilityScore=round(sus_score, 1),
        aiExplanation=(
            f"This hamper strikes the ideal balance: strong sustainability ({sus_score:.0f}/100), "
            f"high occasion alignment, and excellent value. Perfect for most corporate gifting scenarios."
        ),
    )


def _build_premium_hamper(
    scored: List[Tuple[Product, float, dict]],
    target_budget: float,
    quantity: int,
    occasion: str,
    message: str = None,
) -> HamperOption:
    """
    Premium tier: 85–100%, 2–4 items, highest popularity.
    """
    min_spend = target_budget * 0.85
    max_spend = target_budget * 1.00

    # Sort by popularity + composite score
    candidates = sorted(
        scored,
        key=lambda x: (x[2].get("popularity", 0) * 0.6 + x[1] * 0.4),
        reverse=True
    )

    best_combo = _pick_combination(
        candidates=candidates,
        min_spend=min_spend,
        max_spend=max_spend,
        max_items=4,
        quantity=quantity,
    )

    if not best_combo:
        return None

    items, total = best_combo
    sus_score = calculate_hamper_sustainability_score([prod for prod, _, _ in items])

    return HamperOption(
        tier="premium",
        title=f"Premium {occasion.title()} Hamper",
        description=(
            f"An upscale hamper featuring {len(items)} highly-rated products that "
            f"make a memorable impression. Maximises your budget for premium gifting."
        ),
        items=[_to_hamper_item(prod, 1) for prod, _, _ in items],
        totalCost=round(total, 2),
        budgetLeft=round(target_budget - total, 2),
        sustainabilityScore=round(sus_score, 1),
        aiExplanation=(
            f"This hamper uses your full budget to deliver a high-impact gift. "
            f"All products are top-rated and popular ({sus_score:.0f}/100 sustainability). "
            f"Ideal for executive or VIP recipients."
        ),
    )


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _pick_combination(
    candidates: List[Tuple[Product, float, dict]],
    min_spend: float,
    max_spend: float,
    max_items: int,
    quantity: int,
) -> Tuple[List[Tuple[Product, float, dict]], float] | None:
    """
    Greedy knapsack: add top-scoring products until min_spend is reached,
    not exceeding max_spend. Returns (selected_items, total_cost) or None.
    """
    selected = []
    running_total = 0.0

    for candidate in candidates:
        product, score, breakdown = candidate
        price = product.effective_price(quantity)

        if len(selected) >= max_items:
            break

        # Try adding this product
        new_total = running_total + price
        if new_total <= max_spend:
            selected.append(candidate)
            running_total = new_total

        # If we've hit min spend, we can stop (greedy satisfied)
        if running_total >= min_spend:
            break

    if running_total < min_spend:
        return None  # Couldn't reach min spend

    return selected, running_total


def _to_hamper_item(product: Product, qty: int) -> HamperItem:
    return HamperItem(
        id=product.id,
        name=product.name,
        image=product.image,
        price=product.basePrice,
        quantity=qty,
    )
