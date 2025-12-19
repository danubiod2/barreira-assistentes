"""
Pydantic schemas for Department entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from app.schemas.common import BaseResponseSchema


class DepartmentBase(BaseModel):
    """Base schema for Department."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    keywords: Optional[List[str]] = None
    responsible_users: Optional[List[str]] = None
    is_active: bool = True


class DepartmentCreate(DepartmentBase):
    """Schema for creating a department."""
    pass


class DepartmentUpdate(BaseModel):
    """Schema for updating a department."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    keywords: Optional[List[str]] = None
    responsible_users: Optional[List[str]] = None
    is_active: Optional[bool] = None


class DepartmentResponse(DepartmentBase, BaseResponseSchema):
    """Schema for department response."""
    model_config = ConfigDict(from_attributes=True)
