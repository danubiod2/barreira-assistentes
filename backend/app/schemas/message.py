"""
Pydantic schemas for Message entity.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.schemas.common import BaseResponseSchema


class MessageBase(BaseModel):
    """Base schema for Message."""
    conversation_id: str
    sender_type: str = Field(..., max_length=9)  # user, client, system
    sender_id: Optional[str] = None
    content: str = Field(..., min_length=1)
    media_url: Optional[str] = None
    media_type: Optional[str] = None
    whatsapp_message_id: Optional[str] = None
    status: str = Field("enviada", max_length=9)  # enviada, entregue, lida, erro


class MessageCreate(MessageBase):
    """Schema for creating a message."""
    pass


class MessageUpdate(BaseModel):
    """Schema for updating a message."""
    status: Optional[str] = Field(None, max_length=9)
    delivered_at: Optional[datetime] = None
    read_at: Optional[datetime] = None


class MessageResponse(MessageBase, BaseResponseSchema):
    """Schema for message response."""
    delivered_at: Optional[datetime] = None
    read_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class MessageSend(BaseModel):
    """Schema for sending a message."""
    conversation_id: str
    content: str = Field(..., min_length=1)
    media_url: Optional[str] = None
    media_type: Optional[str] = None
