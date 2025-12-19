"""
Pydantic schemas for WhatsApp operations.
"""
from pydantic import BaseModel, Field
from typing import Optional


class WhatsAppSendMessage(BaseModel):
    """Schema for sending WhatsApp message."""
    to: str = Field(..., description="Phone number with country code")
    message: str = Field(..., min_length=1)
    media_url: Optional[str] = None


class WhatsAppSendTemplate(BaseModel):
    """Schema for sending WhatsApp template message."""
    to: str = Field(..., description="Phone number with country code")
    template_name: str
    template_params: Optional[dict] = None


class WhatsAppWebhook(BaseModel):
    """Schema for WhatsApp webhook data."""
    from_number: str
    to_number: str
    message: Optional[str] = None
    media_url: Optional[str] = None
    media_type: Optional[str] = None
    message_id: str
    timestamp: str


class WhatsAppStatus(BaseModel):
    """Schema for WhatsApp connection status."""
    connected: bool
    provider: str
    phone_number: Optional[str] = None
    last_connected: Optional[str] = None
