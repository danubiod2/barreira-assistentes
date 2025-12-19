"""
Pydantic schemas for Conversation entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.schemas.common import BaseResponseSchema


class ConversationBase(BaseModel):
    """Base schema for Conversation."""
    client_phone: str = Field(..., max_length=20)
    client_name: Optional[str] = Field(None, max_length=255)
    status: str = Field("ativa", max_length=7)  # ativa, fechada
    assigned_to_id: Optional[str] = None
    department: Optional[str] = Field(None, max_length=100)
    active_flow_id: Optional[str] = None
    flow_state: Optional[dict] = None
    priority: int = Field(0, ge=0, le=5)
    unread_count: int = Field(0, ge=0)


class ConversationCreate(ConversationBase):
    """Schema for creating a conversation."""
    pass


class ConversationUpdate(BaseModel):
    """Schema for updating a conversation."""
    client_name: Optional[str] = Field(None, max_length=255)
    status: Optional[str] = Field(None, max_length=7)
    assigned_to_id: Optional[str] = None
    department: Optional[str] = Field(None, max_length=100)
    active_flow_id: Optional[str] = None
    flow_state: Optional[dict] = None
    priority: Optional[int] = Field(None, ge=0, le=5)
    unread_count: Optional[int] = Field(None, ge=0)


class ConversationResponse(ConversationBase, BaseResponseSchema):
    """Schema for conversation response."""
    last_message_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ConversationAssign(BaseModel):
    """Schema for assigning conversation to user."""
    user_id: str
    reason: Optional[str] = None


class ConversationTransfer(BaseModel):
    """Schema for transferring conversation."""
    to_user_id: Optional[str] = None
    to_department: Optional[str] = None
    reason: Optional[str] = None


class ConversationClose(BaseModel):
    """Schema for closing conversation."""
    reason: Optional[str] = None
    notes: Optional[str] = None
