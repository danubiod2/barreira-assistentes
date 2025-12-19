"""
Pydantic schemas for User entity.
"""
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.schemas.common import BaseResponseSchema


class UserBase(BaseModel):
    """Base schema for User."""
    email: EmailStr
    nome: str = Field(..., min_length=1, max_length=255)
    role: str = Field("user", max_length=20)  # admin, user, agent
    is_active: bool = True


class UserCreate(UserBase):
    """Schema for creating a user."""
    password: str = Field(..., min_length=6)


class UserUpdate(BaseModel):
    """Schema for updating a user."""
    email: Optional[EmailStr] = None
    nome: Optional[str] = Field(None, min_length=1, max_length=255)
    role: Optional[str] = Field(None, max_length=20)
    is_active: Optional[bool] = None


class UserResponse(UserBase, BaseResponseSchema):
    """Schema for user response."""
    last_login: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class UserPasswordChange(BaseModel):
    """Schema for changing password."""
    current_password: str = Field(..., min_length=6)
    new_password: str = Field(..., min_length=6)


class UserPasswordReset(BaseModel):
    """Schema for password reset."""
    new_password: str = Field(..., min_length=6)
