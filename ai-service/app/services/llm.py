"""
Groq LLM client wrapper.
Handles timeouts, retries, and graceful fallback when the LLM is unavailable.
"""
import asyncio
import json
import logging
import re
from typing import Any, Dict, List, Optional
from groq import Groq, APIStatusError, APITimeoutError, APIConnectionError
from app.config import settings

logger = logging.getLogger(__name__)

# System context injected into every conversation
SYSTEM_PROMPT = """You are Kotravai Hamper's AI gifting assistant — an expert in sustainable, 
eco-friendly corporate gifting for Indian B2B clients.

Your role:
- Help customers find the perfect corporate gifts for their occasions and budgets
- Explain product recommendations clearly and honestly
- Ask clarifying follow-up questions when requirements are vague
- Always cite specific products and prices from the Kotravai Hamper catalogue
- Promote sustainable, eco-friendly options without being preachy
- Keep responses concise and actionable (3–5 sentences max per turn)

Constraints:
- Only recommend products from the Kotravai Hamper catalogue (provided in context)
- Never invent products, prices, materials, or certifications not in the catalogue
- Do not discuss competitor platforms
- If budget or quantity is unclear, ask before recommending
- Respond in a warm, professional tone suitable for B2B buyers

INR currency: use ₹ symbol. Prices are per hamper unit.
"""


def _get_client() -> Optional[Groq]:
    """Instantiate Groq client. Returns None if no key is configured."""
    if not settings.GROQ_API_KEY or settings.GROQ_API_KEY.startswith("gsk_CHANGE"):
        return None
    return Groq(api_key=settings.GROQ_API_KEY)


async def chat_completion(
    messages: List[Dict[str, str]],
    catalogue_context: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: Optional[int] = None,
) -> Optional[str]:
    """
    Call Groq chat completion API.

    Args:
        messages:          Conversation history as [{"role": "...", "content": "..."}]
        catalogue_context: Optional product summary injected as system context
        temperature:       Sampling temperature (0 = deterministic)
        max_tokens:        Max tokens in response (defaults to settings.GROQ_MAX_TOKENS)

    Returns:
        Response string or None if the LLM call fails.
    """
    client = _get_client()
    if client is None:
        logger.warning("No Groq API key configured — using rule-based fallback")
        return None

    # Build system message with optional catalogue context
    system_content = SYSTEM_PROMPT
    if catalogue_context:
        system_content += f"\n\nCURRENT PRODUCT CATALOGUE:\n{catalogue_context}"

    full_messages = [{"role": "system", "content": system_content}] + messages

    try:
        response = await asyncio.wait_for(
            asyncio.to_thread(
                client.chat.completions.create,
                model=settings.GROQ_MODEL,
                messages=full_messages,
                temperature=temperature,
                max_tokens=max_tokens or settings.GROQ_MAX_TOKENS,
            ),
            timeout=float(settings.GROQ_TIMEOUT_SECONDS),
        )
        content = response.choices[0].message.content
        logger.debug(f"LLM response ({len(content)} chars)")
        return content

    except asyncio.TimeoutError:
        logger.error(f"Groq API timed out after {settings.GROQ_TIMEOUT_SECONDS}s")
        return None
    except APITimeoutError:
        logger.error("Groq API request timeout")
        return None
    except APIConnectionError as e:
        logger.error(f"Groq API connection error: {e}")
        return None
    except APIStatusError as e:
        logger.error(f"Groq API status error {e.status_code}: {e.message}")
        return None
    except Exception as e:
        logger.exception(f"Unexpected error calling Groq API: {e}")
        return None


async def extract_context_from_message(user_message: str) -> Dict[str, Any]:
    """
    Use LLM to extract structured intent from a natural-language message.
    Falls back to regex extraction if LLM is unavailable.

    Returns dict with optional keys: budget, quantity, occasion, recipientType,
    preferredCategory, sustainability.
    """
    client = _get_client()
    if client is None:
        return _regex_extract(user_message)

    extraction_prompt = f"""
Extract gifting requirements from this message. Return ONLY valid JSON with these fields
(omit fields not mentioned):
  budget (number, INR), quantity (number), occasion (string),
  recipientType (employee|client|executive|vendor),
  preferredCategory (eco-hampers|welcome-kits|executive|stationery|accessories|festive),
  sustainability (boolean)

Message: "{user_message}"

JSON:"""

    try:
        raw = await asyncio.wait_for(
            asyncio.to_thread(
                client.chat.completions.create,
                model=settings.GROQ_MODEL,
                messages=[{"role": "user", "content": extraction_prompt}],
                temperature=0.0,
                max_tokens=256,
            ),
            timeout=10.0,
        )
        text = raw.choices[0].message.content.strip()
        # Strip markdown code fences if present
        text = re.sub(r"```(?:json)?", "", text).strip().strip("`")
        extracted = json.loads(text)
        return {k: v for k, v in extracted.items() if v is not None}
    except (asyncio.TimeoutError, json.JSONDecodeError, Exception) as e:
        logger.debug(f"LLM context extraction failed ({type(e).__name__}), using regex")
        return _regex_extract(user_message)


def _regex_extract(text: str) -> Dict[str, Any]:
    """
    Rule-based fallback: extract budget and quantity using regex.
    Returns only fields we're confident about.
    """
    result: Dict[str, Any] = {}
    t = text.lower()

    # Budget: ₹1200, Rs.1200, 1200 rupees, budget of 1200
    budget_match = re.search(
        r"(?:₹|rs\.?|inr|budget\s+of\s+)\s*(\d[\d,]*)", t
    )
    if budget_match:
        try:
            result["budget"] = float(budget_match.group(1).replace(",", ""))
        except ValueError:
            pass

    # Quantity: 100 pieces / 50 units / 200 hampers
    qty_match = re.search(r"(\d+)\s+(?:pieces?|units?|hampers?|gifts?|employees?)", t)
    if qty_match:
        try:
            result["quantity"] = int(qty_match.group(1))
        except ValueError:
            pass

    # Occasion keywords
    for occasion in ["diwali", "christmas", "holi", "eid", "new year",
                     "onboarding", "farewell", "birthday", "anniversary",
                     "conference", "corporate", "employee", "client"]:
        if occasion in t:
            result["occasion"] = occasion
            break

    # Recipient type
    for rtype in ["executive", "client", "vendor", "employee"]:
        if rtype in t:
            result["recipientType"] = rtype
            break

    # Sustainability
    if any(word in t for word in ["eco", "sustainable", "green", "organic", "environment"]):
        result["sustainability"] = True

    return result


def build_catalogue_context(products: list, max_products: int = 15) -> str:
    """
    Build a compact product catalogue string for injection into the LLM system prompt.
    Includes only the fields the LLM needs; keeps token count low.
    """
    lines = ["ID | Name | Category | Price | Stock | Eco | Tags"]
    lines.append("-" * 70)

    for p in products[:max_products]:
        s = p.sustainability
        eco = "✓" if s.ecofriendly else "✗"
        cat = p.categoryName or "—"
        tags = ", ".join(p.tags[:4]) if p.tags else "—"
        lines.append(
            f"{p.id} | {p.name} | {cat} | ₹{p.basePrice:,.0f} | "
            f"Stock:{p.stockQuantity} | Eco:{eco} | {tags}"
        )

    return "\n".join(lines)
