"""
Common Pydantic schemas used across the application.
"""
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class TimestampSchema(BaseModel):
    """Schema with timestamp fields."""
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class BaseResponseSchema(TimestampSchema):
    """Base response schema with common fields."""
    id: str


class PaginationParams(BaseModel):
    """Schema for pagination parameters."""
    skip: int = 0
    limit: int = 100
    sort_by: Optional[str] = None
    sort_desc: bool = False


class PaginatedResponse(BaseModel):
    """Schema for paginated responses."""
    items: list
    total: int
    skip: int
    limit: int
    
    model_config = ConfigDict(from_attributes=True)
