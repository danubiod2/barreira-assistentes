"""
Pydantic schemas for Knowledge Article entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from app.schemas.common import BaseResponseSchema


class KnowledgeArticleBase(BaseModel):
    """Base schema for Knowledge Article."""
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    category: Optional[str] = Field(None, max_length=100)
    tags: Optional[List[str]] = None
    is_published: bool = False


class KnowledgeArticleCreate(KnowledgeArticleBase):
    """Schema for creating a knowledge article."""
    created_by: str


class KnowledgeArticleUpdate(BaseModel):
    """Schema for updating a knowledge article."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    content: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = Field(None, max_length=100)
    tags: Optional[List[str]] = None
    is_published: Optional[bool] = None


class KnowledgeArticleResponse(KnowledgeArticleBase, BaseResponseSchema):
    """Schema for knowledge article response."""
    created_by: str
    views: int = 0
    model_config = ConfigDict(from_attributes=True)


class KnowledgeArticleSearch(BaseModel):
    """Schema for searching knowledge articles."""
    query: str = Field(..., min_length=1)
    category: Optional[str] = None
    tags: Optional[List[str]] = None
