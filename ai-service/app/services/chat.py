"""
Feature 3: AI Gifting Chat Assistant.
Conversational interface powered by Groq LLM with context extraction and product suggestions.
"""
import logging
from typing import Dict, Any
from app.models import ChatRequest, ChatResponse, ChatMessage
from app.services.catalogue import fetch_products
from app.services.llm import (
    chat_completion, extract_context_from_message, build_catalogue_context
)
from app.services.recommend import get_recommendations
from app.models import RecommendRequest

logger = logging.getLogger(__name__)


async def handle_chat(req: ChatRequest) -> ChatResponse:
    """
    Main chat entry point.
    
    Flow:
      1. Extract structured context (budget, occasion, etc.) from the message
      2. Build conversation history with catalogue context if available
      3. Call Groq LLM for conversational response
      4. If enough context is available, run recommendations and attach
      5. Return response with optional product suggestions
    """
    # ── 1. Extract structured intent ──────────────────────────────────────────
    extracted = await extract_context_from_message(req.message)
    
    # Merge with any user-provided context
    if req.context:
        extracted.update(req.context)

    # ── 2. Build conversation history ─────────────────────────────────────────
    messages = [{"role": msg.role, "content": msg.content} for msg in req.history]
    messages.append({"role": "user", "content": req.message})

    # ── 3. Build catalogue context (top products for injection) ───────────────
    try:
        all_products = await fetch_products(in_stock_only=True)
        catalogue_text = build_catalogue_context(all_products, max_products=12)
    except Exception as e:
        logger.warning(f"Failed to fetch catalogue for LLM context: {e}")
        catalogue_text = None

    # ── 4. Call LLM ───────────────────────────────────────────────────────────
    response_text = await chat_completion(
        messages=messages,
        catalogue_context=catalogue_text,
        temperature=0.7,
    )

    if response_text is None:
        # LLM failed — return a rule-based fallback
        response_text = _fallback_response(req.message, extracted)

    # ── 5. If we have enough context, attach product recommendations ──────────
    suggested_products = []

    if _has_min_recommend_context(extracted):
        try:
            rec_req = RecommendRequest(
                budget=extracted.get("budget", 1000),
                quantity=extracted.get("quantity", 50),
                occasion=extracted.get("occasion", "corporate"),
                recipientType=extracted.get("recipientType", "employee"),
                preferredCategory=extracted.get("preferredCategory"),
                sustainability=extracted.get("sustainability", False),
                description=req.message,
            )
            rec_resp = await get_recommendations(rec_req)
            suggested_products = rec_resp.recommendations[:5]  # Top 5
        except Exception as e:
            logger.error(f"Failed to generate product suggestions: {e}")

    return ChatResponse(
        response=response_text,
        extractedContext=extracted if extracted else None,
        suggestedProducts=suggested_products,
    )


def _has_min_recommend_context(context: Dict[str, Any]) -> bool:
    """Check if we have enough fields to run a meaningful recommendation."""
    return "budget" in context or "occasion" in context


def _fallback_response(message: str, extracted: Dict[str, Any]) -> str:
    """
    Rule-based fallback when LLM is unavailable.
    Provides basic keyword-matching responses.
    """
    msg_lower = message.lower()

    if not extracted:
        return (
            "I'm here to help you find the perfect corporate gifts! To give you "
            "personalized recommendations, could you tell me:\n"
            "• Your budget per hamper (₹)\n"
            "• How many gifts you need\n"
            "• The occasion (Diwali, employee onboarding, etc.)"
        )

    # Partial context
    missing = []
    if "budget" not in extracted:
        missing.append("budget per hamper")
    if "quantity" not in extracted:
        missing.append("quantity needed")
    if "occasion" not in extracted:
        missing.append("occasion")

    if missing:
        return (
            f"Great! I've noted: {', '.join(f'{k}={v}' for k,v in extracted.items())}. "
            f"To complete your request, could you also share: {', '.join(missing)}?"
        )

    # We have full context
    return (
        f"Perfect! I'll find sustainable corporate gifts for {extracted.get('occasion', 'your event')} "
        f"within ₹{extracted.get('budget', 'your budget')} per hamper (×{extracted.get('quantity', 'your quantity')}). "
        f"Let me prepare some recommendations..."
    )
