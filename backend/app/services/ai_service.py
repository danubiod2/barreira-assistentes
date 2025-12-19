from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.ai_settings import AISettings
from app.core.encryption import encrypt_value, decrypt_value
import os
# Assuming schemas are defined or we use dicts for now to keep it simple
#Ideally we should have schemas defined. 

class AIService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AIService, cls).__new__(cls)
        return cls._instance

    def get_settings(self, db: Session) -> AISettings:
        """Get or create AI settings"""
        settings = db.query(AISettings).first()
        if not settings:
            settings = AISettings(
                active_provider="openai",
                is_configured=False
            )
            db.add(settings)
            db.commit()
            db.refresh(settings)
        
        # Enforce correct Gemini model if it's outdated or wrong
        if settings.gemini_model != "models/gemini-2.5-flash":
            settings.gemini_model = "models/gemini-2.5-flash"
            db.add(settings)
            db.commit()
            db.refresh(settings)
            
        return settings

    def update_settings(self, db: Session, data: dict) -> AISettings:
        """Update AI settings"""
        settings = self.get_settings(db)
        
        # Provider
        if "active_provider" in data:
            settings.active_provider = data["active_provider"]
        
        # OpenAI
        if data.get("openai_api_key"):
            settings.openai_api_key = encrypt_value(data["openai_api_key"])
        if data.get("openai_model"):
            settings.openai_model = data["openai_model"]
            
        # Gemini
        if data.get("gemini_api_key"):
            settings.gemini_api_key = encrypt_value(data["gemini_api_key"])
        # Always enforce correct Gemini model
        if data.get("gemini_model") or args.get("active_provider") == "gemini":
            settings.gemini_model = "models/gemini-2.5-flash"

        # Ollama
        if data.get("ollama_url"):
            settings.ollama_url = data["ollama_url"]
        if data.get("ollama_model"):
            settings.ollama_model = data["ollama_model"]

        # General
        for field in ["temperature", "max_tokens", "sentiment_analysis", "auto_learning"]:
            if field in data:
                setattr(settings, field, data[field])
        
        settings.is_configured = True
        db.commit()
        db.refresh(settings)
        return settings

    def get_provider_config(self, db: Session) -> dict:
        """Get decrypted config for internal use"""
        settings = self.get_settings(db)
        config = {
            "temperature": settings.temperature,
            "max_tokens": settings.max_tokens
        }
        
        if settings.active_provider == "openai":
            config["api_key"] = decrypt_value(settings.openai_api_key) if settings.openai_api_key else None
            config["model"] = settings.openai_model
        elif settings.active_provider == "gemini":
            # Try decrypted key; if missing, fallback to GOOGLE_API_KEY env var
            api_key = decrypt_value(settings.gemini_api_key) if settings.gemini_api_key else None
            if not api_key:
                api_key = os.getenv("GOOGLE_API_KEY")
                if api_key:
                    print("⚠️  Using GOOGLE_API_KEY from environment for Gemini provider.")
            config["api_key"] = api_key
            config["model"] = "models/gemini-2.5-flash"
        elif settings.active_provider == "ollama":
            config["base_url"] = settings.ollama_url
            config["model"] = settings.ollama_model
            
        return config

ai_service = AIService()
