from typing import Optional
from sqlalchemy.orm import Session
from app.models.whatsapp_settings import WhatsAppSettings
from app.core.encryption import encrypt_value, decrypt_value

class WhatsAppService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(WhatsAppService, cls).__new__(cls)
        return cls._instance

    def get_settings(self, db: Session) -> WhatsAppSettings:
        """Get or create WhatsApp settings"""
        settings = db.query(WhatsAppSettings).first()
        if not settings:
            settings = WhatsAppSettings(
                active_provider="meta",
                is_configured=False
            )
            db.add(settings)
            db.commit()
            db.refresh(settings)
        return settings

    def update_settings(self, db: Session, data: dict) -> WhatsAppSettings:
        """Update WhatsApp settings"""
        settings = self.get_settings(db)
        
        # Provider
        if "active_provider" in data:
            settings.active_provider = data["active_provider"]
            
        # Meta
        if data.get("meta_phone_number_id"):
            settings.meta_phone_number_id = data["meta_phone_number_id"]
        if data.get("meta_access_token"):
            settings.meta_access_token = encrypt_value(data["meta_access_token"])
        if data.get("meta_webhook_verify_token"):
            settings.meta_webhook_verify_token = encrypt_value(data["meta_webhook_verify_token"])

        # Twilio
        if data.get("twilio_account_sid"):
            settings.twilio_account_sid = data["twilio_account_sid"]
        if data.get("twilio_auth_token"):
            settings.twilio_auth_token = encrypt_value(data["twilio_auth_token"])
        if data.get("twilio_from_number"):
            settings.twilio_from_number = data["twilio_from_number"]

        # WAHA
        if data.get("waha_base_url"):
            settings.waha_base_url = data["waha_base_url"]
        if data.get("waha_api_key"):
            settings.waha_api_key = encrypt_value(data["waha_api_key"])
        if data.get("waha_session"):
            settings.waha_session = data["waha_session"]

        settings.is_configured = True
        db.commit()
        db.refresh(settings)
        return settings

whatsapp_service = WhatsAppService()
