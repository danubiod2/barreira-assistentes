"""
API endpoints for Cache management.
"""
from fastapi import APIRouter, HTTPException
from app.core.cache import cache
from pydantic import BaseModel
from typing import Any, Optional

router = APIRouter()


class CacheSetRequest(BaseModel):
    """Request schema for setting cache."""
    key: str
    value: Any
    ttl: int = 300


@router.get("/stats")
def get_cache_stats():
    """
    Get cache statistics and status.
    """
    try:
        if not cache.is_available():
            return {
                "status": "unavailable",
                "message": "Redis cache is not connected"
            }
        
        # Get Redis info
        info = cache.redis_client.info()
        
        return {
            "status": "available",
            "connected_clients": info.get("connected_clients", 0),
            "used_memory_human": info.get("used_memory_human", "0B"),
            "total_keys": cache.redis_client.dbsize(),
            "uptime_seconds": info.get("uptime_in_seconds", 0)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{key}")
def get_cache_value(key: str):
    """
    Get value from cache by key.
    """
    try:
        value = cache.get(key)
        if value is None:
            raise HTTPException(status_code=404, detail="Key not found in cache")
        return {"key": key, "value": value}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/")
def set_cache_value(request: CacheSetRequest):
    """
    Set value in cache with TTL.
    """
    try:
        success = cache.set(request.key, request.value, request.ttl)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to set cache value")
        return {
            "status": "success",
            "key": request.key,
            "ttl": request.ttl
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{key}")
def delete_cache_value(key: str):
    """
    Delete value from cache by key.
    """
    try:
        success = cache.delete(key)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to delete cache value")
        return {"status": "deleted", "key": key}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/pattern/{pattern}")
def delete_cache_pattern(pattern: str):
    """
    Delete all keys matching pattern.
    """
    try:
        count = cache.delete_pattern(pattern)
        return {
            "status": "deleted",
            "pattern": pattern,
            "deleted_keys": count
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/clear")
def clear_all_cache():
    """
    Clear all cache (use with caution).
    """
    try:
        success = cache.clear_all()
        if not success:
            raise HTTPException(status_code=500, detail="Failed to clear cache")
        return {"status": "cleared", "message": "All cache cleared successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
