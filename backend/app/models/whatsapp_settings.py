from sqlalchemy import Column, String, Text, DateTime, Boolean
from sqlalchemy.sql import func
from app.database import Base
import uuid


class WhatsAppSettings(Base):
    """WhatsApp provider settings with encrypted credentials"""
    __tablename__ = "whatsapp_settings"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Active provider: meta, twilio, waha
    active_provider = Column(String, nullable=False, default="meta")
    
    # Meta WhatsApp credentials (encrypted)
    meta_phone_number_id = Column(Text, nullable=True)
    meta_access_token = Column(Text, nullable=True)
    meta_webhook_verify_token = Column(Text, nullable=True)
    
    # Twilio credentials (encrypted)
    twilio_account_sid = Column(Text, nullable=True)
    twilio_auth_token = Column(Text, nullable=True)
    twilio_from_number = Column(String, nullable=True)
    
    # WAHA credentials (encrypted)
    waha_base_url = Column(String, nullable=True)
    waha_api_key = Column(Text, nullable=True)
    waha_session = Column(String, nullable=True, default="default")
    
    # Status
    is_configured = Column(Boolean, default=False)
    last_tested_at = Column(DateTime(timezone=True), nullable=True)
    test_status = Column(String, nullable=True)  # success, failed, pending
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<WhatsAppSettings(provider={self.active_provider}, configured={self.is_configured})>"
