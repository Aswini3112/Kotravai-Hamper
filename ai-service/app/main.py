"""
Kotravai Hamper AI Service — FastAPI application.

Endpoints:
  GET  /health                  — liveness / readiness probe
  POST /ai/recommend            — Feature 1: product recommendations
  POST /ai/generate-hampers     — Feature 2: 3-tier hamper generator
  POST /ai/chat                 — Feature 3: conversational assistant
  POST /ai/sustainability-score — Feature 4: explainable sustainability scoring
"""
import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.models import (
    RecommendRequest, RecommendResponse,
    GenerateHampersRequest, GenerateHampersResponse,
    ChatRequest, ChatResponse,
    SustainabilityScoreRequest, SustainabilityScoreResponse,
    ErrorResponse,
)
from app.services import catalogue as catalogue_svc
from app.services.recommend import get_recommendations
from app.services.hampers import generate_hampers
from app.services.chat import handle_chat
from app.services.sustainability import score_products as sustainability_score

logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


# ── Lifespan: warm up the product cache on startup ────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Kotravai Hamper AI Service starting up...")
    try:
        await catalogue_svc.fetch_products(force_refresh=True)
        logger.info("Product catalogue pre-loaded successfully")
    except Exception as e:
        logger.warning(f"Could not pre-load catalogue (backend may not be running yet): {e}")
    yield
    logger.info("Kotravai Hamper AI Service shutting down")


# ── App setup ─────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Kotravai Hamper AI Service",
    description="AI-powered product recommendation, hamper generation, chat assistant, and sustainability scoring.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# ── Middleware: request timing ────────────────────────────────────────────────

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = round((time.perf_counter() - start) * 1000)
    response.headers["X-Process-Time-Ms"] = str(elapsed)
    return response


# ── Internal service key guard ────────────────────────────────────────────────

def _require_service_key(x_service_key: str = Header(default="")):
    """
    Lightweight internal auth: Express backend must include X-Service-Key.
    Skipped when the key is not configured (dev mode).
    """
    configured_key = settings.AI_SERVICE_KEY
    if not configured_key or configured_key == "kotravai_internal_service_key_change_in_production":
        return  # Dev mode — no enforcement
    if x_service_key != configured_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-Service-Key header",
        )


# ── Global exception handler ──────────────────────────────────────────────────

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled error on {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": "Internal server error", "detail": str(exc)},
    )


# ─────────────────────────────────────────────────────────────────────────────
# ENDPOINTS
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/health", tags=["Health"])
async def health():
    """Liveness and readiness probe."""
    from app.services.catalogue import _cache
    cached_products = len(_cache.products)
    cached_at = _cache.last_fetch.isoformat() if _cache.last_fetch else None

    return {
        "success": True,
        "service": "Kotravai Hamper AI Service",
        "version": "1.0.0",
        "status": "ok",
        "catalogue": {
            "productsLoaded": cached_products,
            "cacheLastRefreshed": cached_at,
        },
        "llm": {
            "provider": "Groq",
            "model": settings.GROQ_MODEL,
            "configured": bool(
                settings.GROQ_API_KEY and
                not settings.GROQ_API_KEY.startswith("gsk_CHANGE")
            ),
        },
    }


@app.post(
    "/ai/recommend",
    response_model=RecommendResponse,
    tags=["Recommendations"],
    summary="Get ranked product recommendations for a gifting request",
)
async def recommend(
    req: RecommendRequest,
    x_service_key: str = Header(default=""),
):
    """
    **Feature 1 — Product Recommendation**

    Fetches the live product catalogue from the Express backend, applies hard
    filters (budget, stock, minimum quantity), scores every eligible product on
    five weighted dimensions, and returns the top-8 ranked results with
    transparent score breakdowns and human-readable explanations.

    **Request fields:**
    - `budget` — budget per hamper unit in INR (required)
    - `quantity` — number of hampers (required)
    - `occasion` — e.g. "diwali", "employee onboarding"
    - `recipientType` — employee | client | executive | vendor
    - `preferredCategory` — optional category slug
    - `sustainability` — set true to filter and boost eco-friendly products
    - `description` — optional free-text requirements
    """
    _require_service_key(x_service_key)
    logger.info(f"Recommend: budget=₹{req.budget}, qty={req.quantity}, occasion={req.occasion}")
    return await get_recommendations(req)


@app.post(
    "/ai/generate-hampers",
    response_model=GenerateHampersResponse,
    tags=["Hampers"],
    summary="Generate budget / balanced / premium hamper options",
)
async def generate_hampers_endpoint(
    req: GenerateHampersRequest,
    x_service_key: str = Header(default=""),
):
    """
    **Feature 2 — AI Hamper Generator**

    Generates up to three hamper options:
    - **Budget** (50–70% of budget): max sustainability, 1–2 items
    - **Balanced** (70–85%): best composite score, 2–3 items
    - **Premium** (85–100%): highest popularity, 2–4 items

    All products are drawn from the live catalogue. Prices are sourced from MongoDB.
    Stock constraints are respected. Each tier includes an AI-generated explanation.
    """
    _require_service_key(x_service_key)
    logger.info(f"GenerateHampers: budget=₹{req.budget}, qty={req.quantity}, occasion={req.occasion}")
    return await generate_hampers(req)


@app.post(
    "/ai/chat",
    response_model=ChatResponse,
    tags=["Chat"],
    summary="Conversational gifting assistant",
)
async def chat(
    req: ChatRequest,
    x_service_key: str = Header(default=""),
):
    """
    **Feature 3 — AI Gifting Assistant**

    Accepts a natural-language message plus optional conversation history.
    The service:
    1. Extracts structured intent (budget, occasion, etc.) via LLM or regex
    2. Calls Groq to generate a conversational reply grounded in the live catalogue
    3. If enough context is present, attaches ranked product suggestions
    4. Falls back to rule-based responses if the LLM is unavailable

    Returns `response` (string), `extractedContext`, and `suggestedProducts`.
    """
    _require_service_key(x_service_key)
    logger.info(f"Chat: message length={len(req.message)}, history={len(req.history)} turns")
    return await handle_chat(req)


@app.post(
    "/ai/sustainability-score",
    response_model=SustainabilityScoreResponse,
    tags=["Sustainability"],
    summary="Calculate explainable sustainability scores",
)
async def sustainability_score_endpoint(
    req: SustainabilityScoreRequest,
    x_service_key: str = Header(default=""),
):
    """
    **Feature 4 — Sustainability Scoring**

    Calculates a 0–100 sustainability score for each requested product using
    **only verified attributes from the MongoDB document**:
    - `ecofriendly` flag (35 points)
    - `recyclable` flag (25 points)
    - `carbonNeutral` flag (25 points)
    - `fairTrade` flag (15 points)
    - Tag-based bonus from real product tags (up to 5 points)

    No materials, certifications, or attributes are invented.
    Returns `score`, `breakdown`, `badges`, and `explanation` per product.
    """
    _require_service_key(x_service_key)
    logger.info(f"SustainabilityScore: {len(req.productIds)} products")
    return await sustainability_score(req)
