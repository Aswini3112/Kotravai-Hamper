"""
Catalogue service: fetches real products from the Express backend MongoDB.
Implements in-memory caching with TTL to reduce network calls.
"""
import logging
from datetime import datetime, timedelta
from typing import List, Optional
import httpx
from app.config import settings
from app.models import Product, Category

logger = logging.getLogger(__name__)


class CatalogueCache:
    """In-memory cache for products and categories."""
    
    def __init__(self):
        self.products: List[Product] = []
        self.categories: List[Category] = []
        self.last_fetch: Optional[datetime] = None
    
    def is_stale(self) -> bool:
        if self.last_fetch is None:
            return True
        age = datetime.now() - self.last_fetch
        return age.total_seconds() > settings.CATALOGUE_CACHE_TTL
    
    def update(self, products: List[Product], categories: List[Category]):
        self.products = products
        self.categories = categories
        self.last_fetch = datetime.now()
        logger.info(f"Cache updated: {len(products)} products, {len(categories)} categories")


_cache = CatalogueCache()


async def fetch_products(
    force_refresh: bool = False,
    category_slug: Optional[str] = None,
    in_stock_only: bool = True,
    ecofriendly_only: bool = False
) -> List[Product]:
    """
    Fetch products from the Express backend.
    Uses cached data unless force_refresh=True or cache is stale.
    
    Args:
        force_refresh: Bypass cache and fetch fresh data
        category_slug: Filter by category slug (after fetching)
        in_stock_only: Only return products with stockQuantity > 0
        ecofriendly_only: Only return eco-friendly products
    
    Returns:
        List of Product objects matching filters
    """
    if force_refresh or _cache.is_stale():
        await _refresh_cache()
    
    # Apply filters
    products = _cache.products
    
    if in_stock_only:
        products = [p for p in products if p.stockQuantity > 0 and p.isActive]
    
    if category_slug:
        products = [p for p in products if _get_category_slug(p) == category_slug]
    
    if ecofriendly_only:
        products = [p for p in products if p.sustainability.ecofriendly]
    
    return products


async def fetch_categories(force_refresh: bool = False) -> List[Category]:
    """Fetch categories from backend. Uses cache when available."""
    if force_refresh or _cache.is_stale():
        await _refresh_cache()
    return _cache.categories


async def get_product_by_id(product_id: str, force_refresh: bool = False) -> Optional[Product]:
    """Get a single product by ID."""
    products = await fetch_products(force_refresh=force_refresh, in_stock_only=False)
    return next((p for p in products if p.id == product_id), None)


async def _refresh_cache():
    """
    Fetch fresh data from Express backend and update cache.
    Calls GET /api/v1/products and GET /api/v1/categories.
    """
    base_url = settings.BACKEND_URL
    headers = {
        "X-Service-Key": settings.AI_SERVICE_KEY,
        "Content-Type": "application/json"
    }
    
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            # Fetch products
            products_resp = await client.get(
                f"{base_url}/api/v1/products",
                headers=headers,
                params={"limit": 1000}  # Get all products
            )
            products_resp.raise_for_status()
            products_data = products_resp.json()
            
            # Express backend returns { success, data: { products, pagination } }
            if products_data.get("success") and "data" in products_data:
                raw_products = products_data["data"].get("products", [])
            else:
                raw_products = []
            
            # Parse into Product models
            products = []
            for item in raw_products:
                try:
                    # Ensure _id is present (some docs may use 'id')
                    if "_id" not in item and "id" in item:
                        item["_id"] = item["id"]
                    
                    # Populate categoryName if category is populated
                    if isinstance(item.get("category"), dict):
                        item["categoryName"] = item["category"].get("name")
                    
                    products.append(Product.model_validate(item))
                except Exception as e:
                    logger.warning(f"Failed to parse product {item.get('_id', 'unknown')}: {e}")
            
            # Fetch categories
            categories_resp = await client.get(
                f"{base_url}/api/v1/categories",
                headers=headers
            )
            categories_resp.raise_for_status()
            categories_data = categories_resp.json()
            
            if categories_data.get("success") and "data" in categories_data:
                raw_categories = categories_data["data"].get("categories", [])
            else:
                raw_categories = []
            
            categories = []
            for item in raw_categories:
                try:
                    if "_id" not in item and "id" in item:
                        item["_id"] = item["id"]
                    categories.append(Category.model_validate(item))
                except Exception as e:
                    logger.warning(f"Failed to parse category: {e}")
            
            _cache.update(products, categories)
            
        except httpx.HTTPError as e:
            logger.error(f"Failed to fetch catalogue from backend: {e}")
            # If cache is empty, raise; otherwise use stale cache
            if not _cache.products:
                raise RuntimeError("Cannot fetch product catalogue and cache is empty") from e
            logger.warning("Using stale cache due to backend error")


def _get_category_slug(product: Product) -> Optional[str]:
    """Extract category slug from a product's category field."""
    if isinstance(product.category, dict):
        return product.category.get("slug")
    # If category is just a string ObjectId, match against cached categories
    for cat in _cache.categories:
        if cat.id == str(product.category):
            return cat.slug
    return None


async def get_category_by_slug(slug: str) -> Optional[Category]:
    """Find a category by its slug."""
    categories = await fetch_categories()
    return next((c for c in categories if c.slug == slug), None)
