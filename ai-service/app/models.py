"""
Pydantic schemas for every request and response in the Kotravai Hamper AI service.
Field names mirror the MongoDB Product schema exactly:
  basePrice, stockQuantity, minimumQuantity, sustainability (object of booleans).
"""
from __future__ import annotations
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, field_validator


# ─── Catalogue primitives ─────────────────────────────────────────────────────

class SustainabilityFlags(BaseModel):
    """Matches Product.sustainability in MongoDB."""
    ecofriendly:   bool = False
    recyclable:    bool = False
    carbonNeutral: bool = False
    fairTrade:     bool = False

    @property
    def true_count(self) -> int:
        return sum([self.ecofriendly, self.recyclable, self.carbonNeutral, self.fairTrade])


class BulkPricingTier(BaseModel):
    minQuantity:  int
    pricePerUnit: float


class CustomizationOption(BaseModel):
    name:          str
    description:   Optional[str] = None
    priceModifier: float = 0.0


class Product(BaseModel):
    """
    Canonical product as returned by the Express backend /api/v1/products.
    Optional fields may be absent if the document was seeded without them.
    """
    id:                  str = Field(alias="_id")
    name:                str
    description:         str
    category:            Any          # ObjectId string or populated object
    categoryName:        Optional[str] = None
    basePrice:           float
    minimumQuantity:     int = 1
    stockQuantity:       int = 0
    image:               Optional[str] = None
    images:              List[str] = []
    tags:                List[str] = []
    sustainability:      SustainabilityFlags = Field(default_factory=SustainabilityFlags)
    customizationOptions: List[CustomizationOption] = []
    bulkPricing:         List[BulkPricingTier] = []
    orderCount:          int = 0
    isActive:            bool = True

    model_config = {"populate_by_name": True}

    def effective_price(self, quantity: int) -> float:
        """Return best bulk price for a given quantity, falling back to basePrice."""
        eligible = [
            t for t in sorted(self.bulkPricing, key=lambda t: t.minQuantity, reverse=True)
            if t.minQuantity <= quantity
        ]
        return eligible[0].pricePerUnit if eligible else self.basePrice


class Category(BaseModel):
    id:          str = Field(alias="_id")
    name:        str
    slug:        str
    icon:        str = "🎁"
    description: Optional[str] = None
    isActive:    bool = True
    sortOrder:   int = 0

    model_config = {"populate_by_name": True}


# ─── Feature 1: Recommendation ───────────────────────────────────────────────

class RecommendRequest(BaseModel):
    budget:        float = Field(..., gt=0, description="Budget per hamper in INR")
    quantity:      int   = Field(..., gt=0, description="Number of hampers")
    occasion:      str   = Field(..., min_length=1)
    recipientType: str   = Field(default="employee", description="employee | client | executive | vendor")
    preferredCategory: Optional[str] = Field(None, description="Category slug, e.g. eco-hampers")
    sustainability: bool = Field(default=False, description="Prefer eco-friendly products")
    description:   Optional[str] = Field(None, description="Free-text gifting requirements")


class RecommendedProduct(BaseModel):
    id:                  str
    name:                str
    image:               Optional[str]
    basePrice:           float
    categoryName:        Optional[str]
    tags:                List[str]
    sustainability:      SustainabilityFlags
    score:               float = Field(..., description="0–1 composite score")
    scoreBreakdown:      Dict[str, float] = Field(default_factory=dict,
                             description="Per-dimension scores for transparency")
    reason:              str  = Field(..., description="Human-readable explanation")


class RecommendResponse(BaseModel):
    success:         bool = True
    recommendations: List[RecommendedProduct]
    totalFound:      int
    appliedFilters:  Dict[str, Any] = {}


# ─── Feature 2: Hamper Generator ─────────────────────────────────────────────

class GenerateHampersRequest(BaseModel):
    budget:        float  = Field(..., gt=0)
    quantity:      int    = Field(..., gt=0)
    occasion:      str    = Field(..., min_length=1)
    recipientType: str    = "employee"
    preferredCategory: Optional[str] = None
    sustainability: bool  = False
    description:   Optional[str] = None
    customMessage: Optional[str] = None


class HamperItem(BaseModel):
    id:       str
    name:     str
    image:    Optional[str]
    price:    float
    quantity: int


class HamperOption(BaseModel):
    tier:                str    = Field(..., description="budget | balanced | premium")
    title:               str
    description:         str
    items:               List[HamperItem]
    totalCost:           float
    budgetLeft:          float
    sustainabilityScore: float  = Field(..., description="0–100")
    aiExplanation:       str


class GenerateHampersResponse(BaseModel):
    success:  bool = True
    hampers:  List[HamperOption]
    occasion: str
    budget:   float
    quantity: int


# ─── Feature 3: Chat assistant ────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role:    str = Field(..., description="user | assistant")
    content: str


class ChatRequest(BaseModel):
    message:  str           = Field(..., min_length=1)
    history:  List[ChatMessage] = []
    context:  Optional[Dict[str, Any]] = Field(
        None, description="Optional structured context: budget, occasion, etc."
    )


class ChatResponse(BaseModel):
    response:          str
    extractedContext:  Optional[Dict[str, Any]] = None
    suggestedProducts: List[RecommendedProduct]  = []


# ─── Feature 4: Sustainability scoring ───────────────────────────────────────

class SustainabilityScoreRequest(BaseModel):
    productIds: List[str] = Field(..., min_length=1)


class ProductSustainabilityScore(BaseModel):
    id:           str
    name:         str
    score:        float = Field(..., description="0–100 overall score")
    breakdown:    Dict[str, float] = Field(
        default_factory=dict,
        description="Score contribution per dimension"
    )
    badges:       List[str] = Field(
        default_factory=list,
        description="Human-readable earned attributes"
    )
    explanation:  str


class SustainabilityScoreResponse(BaseModel):
    success: bool = True
    scores:  List[ProductSustainabilityScore]


# ─── Shared error envelope ────────────────────────────────────────────────────

class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    detail:  Optional[str] = None
